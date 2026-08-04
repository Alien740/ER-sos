const path = require('path');

module.exports = {
  entry: path.resolve(__dirname, 'index.web.js'),
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'bundle.js',
  },
  resolve: {
    extensions: ['.web.js', '.js', '.jsx', '.json'],
    alias: {
      'react-native$': 'react-native-web'
    }
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx|ts|tsx)$/,
        exclude: /node_modules\/(?!react-native|@react-native|react-native-vector-icons)/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: [
              ['@babel/preset-env', { targets: { browsers: 'last 2 versions' } }],
              '@babel/preset-react'
            ],
            plugins: []
          }
        }
      },
      {
        test: /\.(css)$/,
        use: ['style-loader', 'css-loader']
      },
      {
        test: /\.(png|jpe?g|gif|webp|svg)$/i,
        type: 'asset/resource'
      },
      {
        test: /\.(ttf|otf|woff|woff2|eot)$/,
        use: ['file-loader']
      }
    ]
  },
  devServer: {
    static: {
      directory: path.join(__dirname, 'web')
    },
    compress: true,
    port: 8081,
    hot: true,
    historyApiFallback: true
  },
  mode: 'development'
};
