/* eslint-disable no-undef */

const devCerts = require("office-addin-dev-certs");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const CustomFunctionsMetadataPlugin = require("custom-functions-metadata-plugin");
const HtmlWebpackPlugin = require("html-webpack-plugin");

const urlDev = "https://localhost:3000/";

// قبل از Build نهایی، این آدرس را با آدرس واقعی سایت منتشرشده جایگزین کنید.
// آدرس باید HTTPS باشد و در انتها / داشته باشد.
const urlProd = "https://arashebra.github.io/JalaliDateDiff/";

/* global require, module, process */

function getProductionOrigin() {
  if (urlProd.includes("YOUR-DOMAIN")) {
    throw new Error(
      "Production URL is not configured. Replace YOUR-DOMAIN in webpack.config.js with your actual HTTPS hosting domain."
    );
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(urlProd);
  } catch (error) {
    throw new Error(`Invalid production URL: ${urlProd}`);
  }

  if (parsedUrl.protocol !== "https:") {
    throw new Error("The production URL must use HTTPS.");
  }

  return parsedUrl.origin;
}

async function getHttpsOptions() {
  const httpsOptions = await devCerts.getHttpsServerOptions();
  return { ca: httpsOptions.ca, key: httpsOptions.key, cert: httpsOptions.cert };
}

module.exports = async (env = {}, options = {}) => {
  const dev = options.mode === "development";
  const productionOrigin = dev ? null : getProductionOrigin();
  const normalizedProdUrl = urlProd.endsWith("/") ? urlProd : `${urlProd}/`;

  const config = {
    devtool: "source-map",
    entry: {
      polyfill: ["core-js/stable", "regenerator-runtime/runtime"],
      taskpane: ["./src/taskpane/taskpane.js", "./src/taskpane/taskpane.html"],
      commands: "./src/commands/commands.js",
      functions: "./src/functions/functions.js",
    },
    output: {
      clean: true,
    },
    resolve: {
      extensions: [".html", ".js"],
    },
    module: {
      rules: [
        {
          test: /\.js$/,
          exclude: /node_modules/,
          use: {
            loader: "babel-loader",
          },
        },
        {
          test: /\.html$/,
          exclude: /node_modules/,
          use: "html-loader",
        },
        {
          test: /\.(png|jpg|jpeg|gif|ico)$/,
          type: "asset/resource",
          generator: {
            filename: "assets/[name][ext][query]",
          },
        },
      ],
    },
    plugins: [
      new CustomFunctionsMetadataPlugin({
        output: "functions.json",
        input: "./src/functions/functions.js",
      }),
      new HtmlWebpackPlugin({
        filename: "taskpane.html",
        template: "./src/taskpane/taskpane.html",
        chunks: ["polyfill", "taskpane", "functions", "commands"],
      }),
      new CopyWebpackPlugin({
        patterns: [
          {
            from: "assets/*",
            to: "assets/[name][ext][query]",
          },
          {
            from: "manifest*.xml",
            to: "[name]" + "[ext]",
            transform(content) {
              if (dev) {
                return content;
              }

              // همه آدرس‌های localhost را در Manifest با آدرس هاست واقعی جایگزین می‌کند.
              // آدرس‌های نمونه Contoso نیز به دامنه واقعی افزونه تغییر می‌کنند.
              return content
                .toString()
                .split(urlDev)
                .join(normalizedProdUrl)
                .split("https://www.contoso.com")
                .join(productionOrigin);
            },
          },
        ],
      }),
    ],
    devServer: {
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
      server: {
        type: "https",
        options:
          env.WEBPACK_BUILD || options.https !== undefined
            ? options.https
            : await getHttpsOptions(),
      },
      port: process.env.npm_package_config_dev_server_port || 3000,
    },
  };

  return config;
};
