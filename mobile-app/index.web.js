import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import React from 'react';
import { createRoot } from 'react-dom/client';

AppRegistry.registerComponent(appName, () => App);

const rootTag = document.getElementById('root') || document.getElementById('app');

if (rootTag) {
  try {
    const Root = () => React.createElement(App);
    const root = createRoot(rootTag);
    root.render(React.createElement(App));
  } catch (err) {
    console.error('Render error', err);
    // show error on page for easier debugging
    rootTag.innerHTML = '<pre style="white-space:pre-wrap;color:#f00">' + (err && err.stack ? err.stack : String(err)) + '</pre>';
  }
} else {
  console.error('No root element found for web app');
}
