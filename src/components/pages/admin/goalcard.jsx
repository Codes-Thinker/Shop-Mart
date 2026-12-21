import { motion } from "framer-motion";
import { FiTarget } from "react-icons/fi";
import { Count, ease, fmtMoney, rise } from "./ui";

export default function GoalCard({ revenue, goal, i = 0, className = "" }) {
  const progress = Math.min(revenue / goal, 1);
  const left = Math.max(goal - revenue, 0);

  return (
    <motion.section
      {...rise(i)}
      className={`relative overflow-hidden rounded-[2rem] bg-accent p-6 text-bg sm:p-7 ${className}`}
    >
      <span
        aria-hidden
        className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-bg/10"
      />
      <span
        aria-hidden
        className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-bg/10"
      />

      <div className="relative flex items-center justify-between">
        <h2 className="font-heading text-xl font-bold">Monthly sales goal</h2>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-bg text-accent">
          <FiTarget />
        </span>
      </div>

      <div className="relative mx-auto mt-4 w-full max-w-[17rem]">
        <svg viewBox="0 0 120 70" className="w-full">
          <path
            d="M10 62 A50 50 0 0 1 110 62"
            fill="none"
            strokeWidth="11"
            strokeLinecap="round"
            className="stroke-bg/20"
          />
          <motion.path
            d="M10 62 A50 50 0 0 1 110 62"
            fill="none"
            strokeWidth="11"
            strokeLinecap="round"
            className="stroke-bg"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: progress }}
            transition={{ duration: 1.6, ease, delay: 0.3 }}
          />
        </svg>
        <div className="absolute inset-x-0 bottom-0 text-center">
          <p className="font-heading text-4xl font-extrabold leading-none">
            <Count value={Math.round(progress * 100)} />%
          </p>
          <p className="mt-1 text-xs font-semibold opacity-70">of goal reached</p>
        </div>
      </div>

      <div className="relative mt-6 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-2xl bg-bg/10 p-3">
          <p className="opacity-70">Goal</p>
          <p className="font-heading text-lg font-bold">{fmtMoney(goal)}</p>
        </div>
        <div className="rounded-2xl bg-bg/10 p-3">
          <p className="opacity-70">{left > 0 ? "To go" : "Beaten by"}</p>
          <p className="font-heading text-lg font-bold">
            {fmtMoney(left > 0 ? left : revenue - goal)}
          </p>
        </div>
      </div>
    </motion.section>
  );
}