import {dirname, resolve} from "path";
import {IS_WINDOWS, PLUGINS_FS} from "./native_module.js";

export function arePathsEqual(path1, path2) {
    // 如果文件不存在，那么必然不相等
    if (!PLUGINS_FS.existsSync(path1) || !PLUGINS_FS.existsSync(path2)) {
        return false;
    }

    try {
        // 解析出绝对路径
        // 5.x 的 requireNativeModule("fs") 不提供 realpathSync，退回 path.resolve
        const toAbsolutePath = typeof PLUGINS_FS.realpathSync === "function"
            ? (path) => PLUGINS_FS.realpathSync(path)
            : (path) => resolve(path);
        const absolutePath1 = toAbsolutePath(path1);
        const absolutePath2 = toAbsolutePath(path2);

        // 在 POSIX 系统上，路径是区分大小写的
        if (!IS_WINDOWS) {
            return absolutePath1 === absolutePath2;
        } else {
            // 在 Windows 系统上，路径是不区分大小写的
            return absolutePath1.toLowerCase() === absolutePath2.toLowerCase();
        }
    } catch (err) {
        console.error("Error resolving paths:", err);
        return false;
    }
}

export async function createDirectories(filePath) {
    const dir = dirname(filePath);
    await PLUGINS_FS.promises.mkdir(dir, {recursive: true});
}
