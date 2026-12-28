"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("expo-router/entry");
const react_native_1 = require("react-native");
if (react_native_1.Platform.OS === 'android') {
    const { registerWidgetTaskHandler } = require('react-native-android-widget');
    const { widgetTaskHandler } = require('./src/widgets/widget-task-handler');
    registerWidgetTaskHandler(widgetTaskHandler);
}
