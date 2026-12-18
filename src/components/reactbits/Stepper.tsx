"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepperItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

interface StepperProps {
  steps: StepperItem[];
  onComplete: () => void | Promise<void>;
  nextLabel?: string;
  backLabel?: string;
  completeLabel?: string;
  completing?: boolean;
}

export function Stepper({
  steps,
  onComplete,
  nextLabel = "Lanjut",
  backLabel = "Kembali",
  completeLabel = "Mulai Masuk ke Kindy!",
  completing = false,
}: StepperProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const isLastStep = currentStep === steps.length - 1;

  function goNext() {
    if (isLastStep) {
      void onComplete();
      return;
    }
    setDirection(1);
    setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
  }

  function goBack() {
    if (currentStep === 0) return;
    setDirection(-1);
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  }

  return (
    <div className="w-full rounded-[2rem] border-2 border-stage-950/75 bg-white p-6 sm:p-8 shadow-[5px_6px_0px_rgba(30,32,48,0.14)]">
      {/* Step Indicators */}
      <div className="mb-8 flex items-center justify-between gap-2">
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isActive = index === currentStep;
          return (
            <div key={step.id} className="flex flex-1 items-center last:flex-none">
              <button
                type="button"
                onClick={() => {
                  if (index <= currentStep) {
                    setDirection(index < currentStep ? -1 : 1);
                    setCurrentStep(index);
                  }
                }}
                disabled={index > currentStep}
                aria-label={step.label}
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-stage-950/75 font-mono text-sm font-black transition-all",
                  isCompleted
                    ? "bg-mint text-stage-950 shadow-[4px_4px_0px_rgba(30,32,48,0.15)] cursor-pointer"
                    : isActive
                      ? "bg-blue-600 text-white shadow-[4px_4px_0px_rgba(30,32,48,0.15)] scale-105"
                      : "bg-slate-100 text-slate-400 cursor-not-allowed"
                )}
              >
                {isCompleted ? <Check className="h-5 w-5 stroke-[3]" /> : index + 1}
              </button>

              {index < steps.length - 1 && (
                <div className="mx-2 h-1.5 flex-1 overflow-hidden rounded-full border border-stage-950/75 bg-slate-100">
                  <motion.div
                    initial={false}
                    animate={{ width: index < currentStep ? "100%" : "0%" }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="h-full bg-blue-600"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Step Content */}
      <div className="relative min-h-[250px] overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={steps[currentStep].id}
            initial={{ opacity: 0, x: direction > 0 ? 36 : -36 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -36 : 36 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {steps[currentStep].content}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer Navigation */}
      <div className="mt-8 flex items-center justify-between gap-3 border-t-2 border-dashed border-stage-950/20 pt-6">
        <button
          type="button"
          onClick={goBack}
          disabled={currentStep === 0 || completing}
          className={cn(
            "inline-flex items-center gap-2 rounded-2xl border-2 border-stage-950/75 bg-white px-5 py-3 text-sm font-extrabold text-stage-950 transition-all",
            currentStep === 0
              ? "pointer-events-none opacity-0"
              : "cursor-pointer hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-[4px_4px_0px_rgba(30,32,48,0.15)] active:translate-0 active:shadow-none"
          )}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{backLabel}</span>
        </button>

        <button
          type="button"
          onClick={goNext}
          disabled={completing}
          className={cn(
            "inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-stage-950/75 px-6 py-3 text-sm font-black transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_rgba(30,32,48,0.15)] active:translate-0 active:shadow-none disabled:opacity-60",
            isLastStep
              ? "bg-sunny text-stage-950"
              : "bg-blue-600 text-white"
          )}
        >
          <span>{completing ? "Menyiapkan..." : isLastStep ? completeLabel : nextLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
