"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LEGACY_PREFS_KEY = exports.CURRENT_USER_KEY = exports.USERS_REGISTRY_KEY = void 0;
exports.storageGet = storageGet;
exports.storageSet = storageSet;
exports.storageRemove = storageRemove;
exports.getRegisteredUsers = getRegisteredUsers;
exports.registerUser = registerUser;
exports.loginUser = loginUser;
exports.getCurrentUser = getCurrentUser;
exports.setCurrentUser = setCurrentUser;
exports.updateCurrentUser = updateCurrentUser;
exports.logoutUser = logoutUser;
exports.getStoredTimetablePrefs = getStoredTimetablePrefs;
exports.saveStoredTimetablePrefs = saveStoredTimetablePrefs;
exports.clearStoredTimetablePrefs = clearStoredTimetablePrefs;
const async_storage_1 = __importDefault(require("@react-native-async-storage/async-storage"));
const react_native_1 = require("react-native");
exports.USERS_REGISTRY_KEY = 'campus_timetable_users_registry';
exports.CURRENT_USER_KEY = 'campus_timetable_current_user';
exports.LEGACY_PREFS_KEY = 'campus_timetable_user_prefs';
async function storageGet(key) {
    try {
        if (typeof window === 'undefined') {
            return null;
        }
        if (react_native_1.Platform.OS === 'web' && window.localStorage) {
            return window.localStorage.getItem(key);
        }
        return await async_storage_1.default.getItem(key);
    }
    catch (e) {
        console.warn(`Storage get error for ${key}:`, e);
        return null;
    }
}
async function storageSet(key, value) {
    try {
        if (typeof window === 'undefined') {
            return;
        }
        if (react_native_1.Platform.OS === 'web' && window.localStorage) {
            window.localStorage.setItem(key, value);
        }
        else {
            await async_storage_1.default.setItem(key, value);
        }
    }
    catch (e) {
        console.error(`Storage set error for ${key}:`, e);
    }
}
async function storageRemove(key) {
    try {
        if (typeof window === 'undefined') {
            return;
        }
        if (react_native_1.Platform.OS === 'web' && window.localStorage) {
            window.localStorage.removeItem(key);
        }
        else {
            await async_storage_1.default.removeItem(key);
        }
    }
    catch (e) {
        console.warn(`Storage remove error for ${key}:`, e);
    }
}
/**
 * Get all registered user accounts
 */
async function getRegisteredUsers() {
    try {
        const raw = await storageGet(exports.USERS_REGISTRY_KEY);
        return raw ? JSON.parse(raw) : {};
    }
    catch {
        return {};
    }
}
/**
 * Register a new user account with branch, division, batch and credentials
 */
async function registerUser(account) {
    try {
        const trimmedUsername = account.username.trim();
        if (!trimmedUsername) {
            return { success: false, error: 'Username is required' };
        }
        if (!account.password || account.password.length < 3) {
            return { success: false, error: 'Password must be at least 3 characters' };
        }
        const key = trimmedUsername.toLowerCase();
        const allUsers = await getRegisteredUsers();
        if (allUsers[key]) {
            return { success: false, error: 'An account with this username already exists' };
        }
        allUsers[key] = {
            ...account,
            username: trimmedUsername,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        await storageSet(exports.USERS_REGISTRY_KEY, JSON.stringify(allUsers));
        // Automatically set as current logged in user
        await setCurrentUser(allUsers[key]);
        return { success: true };
    }
    catch (e) {
        return { success: false, error: e?.message || 'Registration failed' };
    }
}
/**
 * Log in an existing user with username & password
 */
async function loginUser(username, password) {
    try {
        const key = username.trim().toLowerCase();
        if (!key) {
            return { success: false, error: 'Please enter your username' };
        }
        const allUsers = await getRegisteredUsers();
        const user = allUsers[key];
        if (!user) {
            return { success: false, error: 'Username not found. Please register first.' };
        }
        if (user.password && user.password !== password) {
            return { success: false, error: 'Incorrect password' };
        }
        await setCurrentUser(user);
        return { success: true, user };
    }
    catch (e) {
        return { success: false, error: e?.message || 'Login error' };
    }
}
/**
 * Get currently logged-in user
 */
async function getCurrentUser() {
    try {
        const raw = await storageGet(exports.CURRENT_USER_KEY);
        if (raw)
            return JSON.parse(raw);
        // Fallback to legacy single-user storage if exists
        const legacyRaw = await storageGet(exports.LEGACY_PREFS_KEY);
        if (legacyRaw) {
            const legacy = JSON.parse(legacyRaw);
            return {
                ...legacy,
                createdAt: legacy.updatedAt || new Date().toISOString(),
                updatedAt: legacy.updatedAt || new Date().toISOString(),
            };
        }
        return null;
    }
    catch {
        return null;
    }
}
/**
 * Set active user
 */
async function setCurrentUser(user) {
    if (user) {
        await storageSet(exports.CURRENT_USER_KEY, JSON.stringify(user));
        // also sync to legacy key for backwards compatibility
        await storageSet(exports.LEGACY_PREFS_KEY, JSON.stringify(user));
    }
    else {
        await storageRemove(exports.CURRENT_USER_KEY);
        await storageRemove(exports.LEGACY_PREFS_KEY);
    }
}
/**
 * Update current user preferences (branch, division, batch)
 */
async function updateCurrentUser(updates) {
    const current = await getCurrentUser();
    if (!current)
        return null;
    const updated = {
        ...current,
        ...updates,
        updatedAt: new Date().toISOString(),
    };
    await setCurrentUser(updated);
    // Sync into registered users registry as well
    const allUsers = await getRegisteredUsers();
    const key = updated.username.toLowerCase();
    if (allUsers[key]) {
        allUsers[key] = updated;
        await storageSet(exports.USERS_REGISTRY_KEY, JSON.stringify(allUsers));
    }
    return updated;
}
/**
 * Log out
 */
async function logoutUser() {
    await storageRemove(exports.CURRENT_USER_KEY);
    await storageRemove(exports.LEGACY_PREFS_KEY);
}
// Backwards compatibility functions
async function getStoredTimetablePrefs() {
    return getCurrentUser();
}
async function saveStoredTimetablePrefs(prefs) {
    await updateCurrentUser(prefs);
}
async function clearStoredTimetablePrefs() {
    await logoutUser();
}
