"use server";

import { sendMail } from "../sendMail";
import {
  CareerEnquiryEmail,
  CareerEnquiryEmailProps,
} from "../templates/careerEnquiry";
import CareerEnquiry from "@/app/models/CareerEnquiry";
import connectDB from "../../mongodb";
import { getToEmail } from "@/lib/services/getToMail.service";
import { uploadToDropbox } from "@/lib/connectDropbox";
import { OTHER_POSITION } from "@/lib/validations/careerApplicationForm";
import { RECAPTCHA_FAILED_MESSAGE, verifyRecaptcha } from "@/lib/recaptcha";

export async function sendCareerApplicationAction(formData: FormData) {
  try {
    // Verify before anything else, so bots can't upload files to Dropbox.
    const recaptchaToken = formData.get("recaptchaToken") as string | null;
    if (!(await verifyRecaptcha(recaptchaToken))) {
      return { success: false, message: RECAPTCHA_FAILED_MESSAGE };
    }

    const firstName = formData.get("firstName") as string;
    const secondName = formData.get("secondName") as string;
    const phoneNumber = formData.get("phoneNumber") as string;
    const email = formData.get("email") as string;
    const currentLocation = formData.get("currentLocation") as string;
    const appliedFor = formData.get("appliedFor") as string;
    const otherPosition = ((formData.get("otherPosition") as string) || "").trim();
    const message = (formData.get("message") as string) || "";
    const cv = formData.get("cv") as File | null;

    if (!firstName || !secondName || !email || !phoneNumber || !currentLocation || !appliedFor || !cv) {
      return { success: false, message: "Missing required fields" };
    }

    if (appliedFor === OTHER_POSITION && !otherPosition) {
      return { success: false, message: "Please enter your desired position" };
    }


    const filename = `${Date.now()}-${cv.name}`;
    const cvUrl = await uploadToDropbox(cv, `/cv/${filename}`);

    // Build email attachment (base64) alongside the Dropbox upload
    const bytes = await cv.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const attachment = {
      filename: cv.name,
      content: buffer.toString("base64"),
      contentType: cv.type,
    };

    await connectDB();
    await CareerEnquiry.create({
      firstName,
      secondName,
      phoneNumber,
      email,
      currentLocation,
      appliedFor,
      otherPosition,
      message,
      cvUrl,
      cvFileName: cv.name,
    });

    const props: CareerEnquiryEmailProps = {
      firstName,
      secondName,
      phoneNumber,
      email,
      currentLocation,
      appliedFor,
      otherPosition,
      message,
    };

    const toEmail = await getToEmail("career");
    await sendMail<CareerEnquiryEmailProps>({
      to: toEmail,
      subject: `New Application from ${firstName} ${secondName}`,
      template: CareerEnquiryEmail,
      props,
      attachments: [attachment],
    });

    return { success: true, message: "Application sent successfully" };
  } catch (error: any) {
    console.error("Career Application Action Error:", error);
    return { success: false, message: error.message || "Something went wrong" };
  }
}