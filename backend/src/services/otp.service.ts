import redis from "../config/redis.js";
import { AppError } from "../errors/AppError.js";
import { generateOTP } from "../utils/otp.util.js";

const OTP_TTL = 5 * 60; // 5 minutes
const RATE_LIMIT_TTL = 30;
const MAX_ATTEMPT_COUNT = 5;

// indentifier can be email or phone number
export const sendOtpService = async (identifier: string) => {
  const otpKey = getOtpKey(identifier);
  const rateLimitKey = `otp:rate:login:${identifier}`;

  const isAllowed = await redis.set(
    rateLimitKey,
    "1",
    "EX",
    RATE_LIMIT_TTL,
    "NX",
  );
  if (!isAllowed) {
    throw new AppError("Too many requests", 429);
  }

  //   Prevent duplicate OTP
  const existingOtp = await redis.get(otpKey);
  if (existingOtp) {
    throw new AppError("OTP already sent. Please wait", 429);
  }

  const otpValue = generateOTP();
  await redis.set(otpKey, otpValue, "EX", OTP_TTL);

  return { message: "OTP sent successfully" };
};

export const verifyOtpService = async (identifier: string, otp: string) => {
  const otpKey = getOtpKey(identifier);
  const attemptKey = `opt:attempts:login:${identifier}`;

  const attemptCount = Number(await redis.get(attemptKey)) || 0;

  if (attemptCount >= MAX_ATTEMPT_COUNT) {
    throw new AppError("Too many failed attempts", 429);
  }

  const storedOtp = await redis.get(otpKey);

  if (!storedOtp) {
    throw new AppError("OTP expired or not found", 400);
  }

  if (storedOtp != otp) {
    const updatedAttemptCount = attemptCount + 1;
    await redis.set(attemptKey, updatedAttemptCount, "EX", OTP_TTL);
    throw new AppError("Invalid OTP", 400);
  }

  await redis.del(otpKey);
  await redis.del(attemptKey);

  return {
    message: "OTP verified successfully",
  };
};

function getOtpKey(identifier: string) {
  return `otp:login:${identifier}`;
}
