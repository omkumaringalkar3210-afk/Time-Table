"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StepProgress = StepProgress;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importDefault(require("react"));
const react_native_1 = require("react-native");
const vector_icons_1 = require("@expo/vector-icons");
const glass_theme_1 = require("@/theme/glass-theme");
const STEPS = ['USER', 'BRANCH', 'DIVISION', 'BATCH'];
function StepProgress({ currentStep }) {
    return ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.container, children: STEPS.map((label, index) => {
            const isCompleted = index < currentStep;
            const isActive = index === currentStep;
            return ((0, jsx_runtime_1.jsxs)(react_1.default.Fragment, { children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.nodeWrapper, children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                    styles.node,
                                    isCompleted && styles.nodeCompleted,
                                    isActive && styles.nodeActive,
                                ], children: isCompleted ? ((0, jsx_runtime_1.jsx)(vector_icons_1.Ionicons, { name: "checkmark", size: 12, color: "#000" })) : ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.innerDot, isActive && styles.innerDotActive] })) }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                    styles.label,
                                    isCompleted && styles.labelCompleted,
                                    isActive && styles.labelActive,
                                ], children: label })] }), index < STEPS.length - 1 && ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                            styles.line,
                            index < currentStep && styles.lineCompleted,
                        ] }))] }, label));
        }) }));
}
const styles = react_native_1.StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        paddingVertical: 14,
        paddingHorizontal: 20,
    },
    nodeWrapper: {
        alignItems: 'center',
    },
    node: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.2)',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    nodeCompleted: {
        backgroundColor: glass_theme_1.GlassColors.cyan,
        borderColor: glass_theme_1.GlassColors.cyan,
    },
    nodeActive: {
        borderColor: glass_theme_1.GlassColors.cyan,
        backgroundColor: glass_theme_1.GlassColors.cyanDim,
        shadowColor: glass_theme_1.GlassColors.cyan,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.9,
        shadowRadius: 10,
        elevation: 8,
    },
    innerDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
    },
    innerDotActive: {
        backgroundColor: glass_theme_1.GlassColors.cyan,
    },
    line: {
        flex: 1,
        height: 2,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        marginHorizontal: 8,
        marginBottom: 16,
    },
    lineCompleted: {
        backgroundColor: glass_theme_1.GlassColors.cyan,
    },
    label: {
        fontSize: 9,
        fontWeight: '700',
        color: glass_theme_1.GlassColors.textDim,
        letterSpacing: 1,
        marginTop: 6,
    },
    labelCompleted: {
        color: 'rgba(0, 229, 255, 0.7)',
    },
    labelActive: {
        color: glass_theme_1.GlassColors.cyan,
        fontWeight: '800',
    },
});
