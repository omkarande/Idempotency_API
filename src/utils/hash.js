import crypto from "crypto";

export const generateHash = (body) => {
  const str = JSON.stringify(body);
  return crypto.createHash("sha256").update(str).digest("hex");
};
