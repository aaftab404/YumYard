import dotenv from "dotenv";
import {
  StandardCheckoutClient,
  Env,
} from "@phonepe-pg/pg-sdk-node";

dotenv.config();

const getPhonePeClient = () => {
  const clientId = process.env.PHONEPE_CLIENT_ID;
  const clientSecret = process.env.PHONEPE_CLIENT_SECRET;
  const clientVersion = Number(process.env.PHONEPE_CLIENT_VERSION);

  if (!clientId || !clientSecret || !clientVersion) {
    throw new Error("PhonePe credentials are missing in Server/.env");
  }

  return StandardCheckoutClient.getInstance(
    clientId,
    clientSecret,
    clientVersion,
    Env.SANDBOX
  );
};

export default getPhonePeClient;