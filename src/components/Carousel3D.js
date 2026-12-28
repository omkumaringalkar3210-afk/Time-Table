"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Carousel3D = Carousel3D;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const glass_theme_1 = require("@/theme/glass-theme");
const { width: SCREEN_WIDTH } = react_native_1.Dimensions.get('window');
function Carousel3D({ data, selectedId, onSelect, cardWidth = 110, cardHeight = 140, type = 'branch', }) {
    const scrollRef = (0, react_1.useRef)(null);
    const cardGap = 16;
    const itemFullWidth = cardWidth + cardGap;
    const spacerWidth = (SCREEN_WIDTH - cardWidth) / 2;
    // Center selected item when selectedId changes or on initial render
    (0, react_1.useEffect)(() => {
        const index = data.findIndex((d) => d.id === selectedId);
        if (index !== -1) {
            const targetOffset = index * itemFullWidth;
            setTimeout(() => {
                scrollRef.current?.scrollTo({ x: targetOffset, animated: true });
            }, 80);
        }
    }, [selectedId, data.length]);
    const handleScrollEnd = (e) => {
        const offsetX = e.nativeEvent.contentOffset.x;
        const index = Math.round(offsetX / itemFullWidth);
        if (index >= 0 && index < data.length) {
            const target = data[index];
            if (target && target.id !== selectedId) {
                onSelect(target);
            }
        }
    };
    const handleItemPress = (item, index) => {
        onSelect(item);
        const targetOffset = index * itemFullWidth;
        scrollRef.current?.scrollTo({ x: targetOffset, animated: true });
    };
    return ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.container, { height: cardHeight + 50 }], children: (0, jsx_runtime_1.jsx)(react_native_1.ScrollView, { ref: scrollRef, horizontal: true, showsHorizontalScrollIndicator: false, snapToInterval: itemFullWidth, decelerationRate: react_native_1.Platform.OS === 'ios' ? 'fast' : 0.9, onMomentumScrollEnd: handleScrollEnd, contentContainerStyle: [
                styles.scrollTrack,
                {
                    paddingLeft: spacerWidth,
                    paddingRight: spacerWidth,
                },
            ], children: data.map((item, index) => {
                const isSelected = item.id === selectedId;
                const displayCode = item.code || item.label || item.id;
                const displayName = item.name || item.sublabel || '';
                return ((0, jsx_runtime_1.jsx)(CardItem, { item: item, displayCode: displayCode, displayName: displayName, isSelected: isSelected, cardWidth: cardWidth, cardHeight: cardHeight, cardGap: cardGap, type: type, onPress: () => handleItemPress(item, index) }, item.id));
            }) }) }));
}
function CardItem({ item, displayCode, displayName, isSelected, cardWidth, cardHeight, cardGap, type, onPress, }) {
    const scale = (0, react_1.useRef)(new react_native_1.Animated.Value(isSelected ? 1.18 : 0.88)).current;
    const glowOpacity = (0, react_1.useRef)(new react_native_1.Animated.Value(isSelected ? 1 : 0)).current;
    (0, react_1.useEffect)(() => {
        react_native_1.Animated.parallel([
            react_native_1.Animated.spring(scale, {
                toValue: isSelected ? 1.18 : 0.88,
                tension: 70,
                friction: 7,
                useNativeDriver: true,
            }),
            react_native_1.Animated.timing(glowOpacity, {
                toValue: isSelected ? 1 : 0,
                duration: 220,
                useNativeDriver: true,
            }),
        ]).start();
    }, [isSelected]);
    const getCodeFontSize = () => {
        if (type === 'division')
            return 44;
        if (type === 'batch')
            return 40;
        return displayCode.length > 4 ? 20 : 26;
    };
    return ((0, jsx_runtime_1.jsx)(react_native_1.Pressable, { onPress: onPress, style: [styles.pressableWrap, { width: cardWidth, marginHorizontal: cardGap / 2 }], children: (0, jsx_runtime_1.jsxs)(react_native_1.Animated.View, { style: [
                styles.glassCard3D,
                {
                    width: cardWidth,
                    height: cardHeight,
                    transform: [{ scale }],
                    borderColor: isSelected ? glass_theme_1.GlassColors.cyan : 'rgba(0, 229, 255, 0.22)',
                    borderWidth: isSelected ? 2.5 : 1.5,
                    backgroundColor: isSelected
                        ? 'rgba(0, 229, 255, 0.12)'
                        : 'rgba(9, 15, 33, 0.65)',
                    ...react_native_1.Platform.select({
                        web: {
                            boxShadow: isSelected
                                ? '0 0 32px rgba(0, 229, 255, 0.75), inset 0 0 16px rgba(0, 229, 255, 0.22)'
                                : 'none',
                            cursor: 'pointer',
                        },
                        default: {
                            shadowColor: glass_theme_1.GlassColors.cyan,
                            shadowOffset: { width: 0, height: 0 },
                            shadowOpacity: isSelected ? 0.95 : 0,
                            shadowRadius: isSelected ? 22 : 0,
                            elevation: isSelected ? 14 : 0,
                        },
                    }),
                },
            ], children: [isSelected && ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.glowHalo, pointerEvents: "none" })), item.emoji && ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.cardEmoji, children: item.emoji })), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                        styles.codeText,
                        {
                            fontSize: getCodeFontSize(),
                            color: isSelected ? glass_theme_1.GlassColors.cyan : 'rgba(255, 255, 255, 0.55)',
                            fontWeight: isSelected ? '900' : '700',
                            ...react_native_1.Platform.select({
                                web: {
                                    textShadow: isSelected ? '0 0 16px rgba(0, 229, 255, 0.9)' : 'none',
                                },
                            }),
                        },
                    ], children: displayCode }), displayName ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { numberOfLines: 2, style: [
                        styles.nameText,
                        {
                            color: isSelected ? '#FFFFFF' : 'rgba(255, 255, 255, 0.35)',
                            fontWeight: isSelected ? '700' : '500',
                        },
                    ], children: displayName })) : null, isSelected && ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.selectedPill, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.selectedPillText, children: "SELECTED" }) }))] }) }));
}
const styles = react_native_1.StyleSheet.create({
    container: {
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    scrollTrack: {
        alignItems: 'center',
        paddingVertical: 14,
    },
    pressableWrap: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    glassCard3D: {
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        position: 'relative',
        overflow: 'hidden',
        ...react_native_1.Platform.select({
            web: {
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
            },
        }),
    },
    glowHalo: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 229, 255, 0.08)',
    },
    cardEmoji: {
        fontSize: 22,
        marginBottom: 4,
    },
    codeText: {
        letterSpacing: 1.5,
        textAlign: 'center',
    },
    nameText: {
        fontSize: 10,
        letterSpacing: 0.5,
        textAlign: 'center',
        marginTop: 4,
        lineHeight: 13,
        paddingHorizontal: 4,
    },
    selectedPill: {
        marginTop: 8,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
        backgroundColor: 'rgba(0, 229, 255, 0.2)',
        borderWidth: 1,
        borderColor: 'rgba(0, 229, 255, 0.4)',
    },
    selectedPillText: {
        fontSize: 8,
        fontWeight: '900',
        color: glass_theme_1.GlassColors.cyan,
        letterSpacing: 1.5,
    },
});
