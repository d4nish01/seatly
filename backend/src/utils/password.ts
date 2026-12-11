import {
    randomBytes,
    scrypt,
    timingSafeEqual
} from "node:crypto";

const KEY_LENGTH = 64;

function deriveKey(
    password: string,
    salt: string
): Promise<Buffer> {
    return new Promise((resolve, reject) => {
        scrypt(
            password,
            salt,
            KEY_LENGTH,
            {
                N: 16384,
                r: 8,
                p: 5,
                maxmem: 64 * 1024 * 1024
            },
            (error, key) => {
                if (error) {
                    reject(error);
                    return;
                }

                resolve(key);
            }
        );
    });
}

export async function hashPassword(
    password: string
): Promise<string> {
    const salt = randomBytes(16).toString("hex");

    const key = await deriveKey(password, salt);

    return `scrypt:${salt}:${key.toString("hex")}`;
}

export async function verifyPassword(
    password: string,
    storedHash: string
): Promise<boolean> {
    const parts = storedHash.split(":");

    if (parts.length !== 3) {
        return false;
    }

    const [algorithm, salt, hash] = parts;

    if (
        algorithm !== "scrypt" ||
        !/^[a-f0-9]{32}$/.test(salt) ||
        !/^[a-f0-9]{128}$/.test(hash)
    ) {
        return false;
    }

    const expected = Buffer.from(hash, "hex");
    const actual = await deriveKey(password, salt);

    return timingSafeEqual(expected, actual);
}
