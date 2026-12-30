import { type Metadata } from "next";
import Link from "next/link";
import SignUpForm from "./form";
import { ArrowLeft } from "lucide-react";
import BrandLogo from "@/components/pets-santa/brand-logo";
import { SITE_COPY } from "@/components/pets-santa/site-copy";
import { isChristmasSeason } from "@/lib/season";

export const metadata: Metadata = {
  title: "Sign Up",
};

export default function SignUpPage() {
  const copy = SITE_COPY[isChristmasSeason() ? "christmas" : "everyday"];

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-slate-50/50 p-4 py-10 text-slate-800">
      {/* Background ornaments */}
      <div className="pointer-events-none absolute left-10 top-16 select-none text-7xl text-red-100">
        {copy.authOrnaments[0]}
      </div>
      <div className="pointer-events-none absolute bottom-16 right-12 select-none text-8xl text-red-100">
        {copy.authOrnaments[1]}
      </div>

      {/* Brand logo */}
      <Link href="/" className="group z-10 mb-8 flex items-center gap-3">
        <BrandLogo size="lg" iconClassName="group-hover:scale-105 group-hover:rotate-0" />
      </Link>

      {/* Auth card */}
      <div className="z-10 w-full max-w-md rounded-3xl border border-slate-100 bg-white px-8 py-8 shadow-xl">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Create Account
          </h1>
          <p className="mt-2 text-sm text-slate-700">
            {copy.signUpLine}
          </p>
        </div>

        <SignUpForm />

        <div className="flex items-center justify-center gap-2">
          <small className="text-sm text-slate-700">
            Already have an account?
          </small>
          <Link
            href="/signin"
            className="text-sm font-bold text-red-600 hover:underline"
          >
            Sign In
          </Link>
        </div>
      </div>

      {/* Back to home */}
      <Link
        href="/"
        className="z-10 mt-6 flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition-colors hover:text-slate-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
  );
}
