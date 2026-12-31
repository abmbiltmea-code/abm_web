"use client";

import { useMemo, useRef } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import ReCAPTCHA from "react-google-recaptcha";
import { toast } from "sonner";
import FormInput from "@/app/components/client/forms/FormInput";
import FormSelect from "@/app/components/client/forms/FormSelect";
import FormTextArea from "@/app/components/client/forms/FormTextArea";
import FormFileInput from "@/app/components/client/forms/FormFileInput";
import CustomButton from "@/app/components/client/common/CustomButton";
import {
  OTHER_POSITION,
  positionApplicationFormSchema,
  PositionApplicationFormValues,
} from "@/lib/validations/careerApplicationForm";
import { sendCareerApplicationAction } from "@/lib/mail/actions/sendCareerEnquiryAction";

export default function PositionApplicationForm({
  positions,
}: {
  positions: string[];
}) {
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<PositionApplicationFormValues>({
    resolver: zodResolver(positionApplicationFormSchema),
    defaultValues: {
      position: "",
      otherPosition: "",
      firstName: "",
      secondName: "",
      phoneNumber: "",
      email: "",
      currentLocation: "",
      message: "",
    },
  });

  // "Other" is always offered last, even if a job with that title exists.
  const positionOptions = useMemo(() => {
    const titles = [...new Set(positions.map((p) => p?.trim()))].filter(
      (p) => p && p.toLowerCase() !== OTHER_POSITION.toLowerCase(),
    );
    return [...titles, OTHER_POSITION].map((p) => ({ label: p, value: p }));
  }, [positions]);

  const isOther = useWatch({ control, name: "position" }) === OTHER_POSITION;
  const cvFileName = useWatch({ control, name: "cv" })?.[0]?.name;

  const onSubmit = async (data: PositionApplicationFormValues) => {
    const recaptchaToken = recaptchaRef.current?.getValue();
    if (!recaptchaToken) {
      toast.error("Please complete the captcha verification");
      return;
    }

    const formData = new FormData();
    formData.append("recaptchaToken", recaptchaToken);
    formData.append("firstName", data.firstName);
    formData.append("secondName", data.secondName);
    formData.append("phoneNumber", data.phoneNumber);
    formData.append("email", data.email);
    formData.append("currentLocation", data.currentLocation);
    formData.append("appliedFor", data.position);
    if (data.position === OTHER_POSITION) {
      formData.append("otherPosition", data.otherPosition ?? "");
    }
    formData.append("message", data.message ?? "");
    formData.append("cv", data.cv[0]);

    try {
      const res = await sendCareerApplicationAction(formData);
      if (res.success) {
        toast.success(res.message);
        reset();
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      // Tokens are single-use: always reset so the user can verify again.
      recaptchaRef.current?.reset();
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="w-full">
      <div className="flex flex-col gap-40">
        <div className="grid sm:grid-cols-2 gap-40 3xl:gap-x-[43px]">
          <FormInput
            label="First Name"
            required
            error={errors.firstName?.message}
            {...register("firstName")}
          />
          <FormInput
            label="Second Name"
            required
            error={errors.secondName?.message}
            {...register("secondName")}
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-40 3xl:gap-x-[43px]">
          <FormInput
            label="Phone Number"
            type="tel"
            required
            error={errors.phoneNumber?.message}
            {...register("phoneNumber")}
          />
          <FormInput
            label="Email Address"
            type="email"
            required
            error={errors.email?.message}
            {...register("email")}
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-40 3xl:gap-x-[43px]">
          <Controller
            name="position"
            control={control}
            render={({ field }) => (
              <FormSelect
                label="Position"
                name="position"
                required
                value={field.value}
                onChange={field.onChange}
                options={positionOptions}
                error={errors.position?.message}
              />
            )}
          />
          {isOther && (
            <FormInput
              label="Desired Position"
              required
              error={errors.otherPosition?.message}
              {...register("otherPosition")}
            />
          )}
          <FormInput
            label="Your Current Location"
            required
            error={errors.currentLocation?.message}
            {...register("currentLocation")}
          />
          {/* Fills the row when the extra "Other" field isn't taking a cell */}
          <div className={isOther ? "" : "sm:col-span-2"}>
            <FormFileInput
              label="Upload CV (PDF/DOC)"
              required
              error={errors.cv?.message as string}
              accept=".pdf,.doc,.docx"
              fileName={cvFileName}
              {...register("cv")}
            />
          </div>
        </div>
        <FormTextArea
          label="Message"
          error={errors.message?.message}
          {...register("message")}
        />
      </div>
      <div className="mt-5">
        <ReCAPTCHA
          ref={recaptchaRef}
          sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || ""}
        />
      </div>
      <div className="mt-[10px] sm:mt-5">
        <CustomButton
          text={isSubmitting ? "Submitting..." : "Submit Application"}
          disabled={isSubmitting}
          type="submit"
        />
      </div>
    </form>
  );
}
