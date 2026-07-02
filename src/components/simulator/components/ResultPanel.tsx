import { HelpCircle, Radio, ShieldAlert, ShieldCheck } from "lucide-react";
import React from "react";
import { SimResult, SimUser } from "../simulator.types";

interface ResultPanelProps {
  simResult: SimResult | null;
  simUser: SimUser;
}

export default function ResultPanel({ simResult, simUser }: ResultPanelProps) {
  return (
    <div className="lg:col-span-5 bg-slate-50/50 p-4 flex flex-col min-h-[350px]">
      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1">
        <Radio className="w-4 h-4 text-slate-500" /> Pipeline Evaluation Output
      </h4>

      <div className="flex-1 flex flex-col justify-between">
        {simResult ? (
          <div className="space-y-3.5">
            <div
              className={`p-3 rounded-lg border flex items-start gap-2.5 ${
                simResult.success ? "bg-emerald-50 border-emerald-200 text-emerald-950" : "bg-rose-50 border-rose-200 text-rose-950"
              }`}
            >
              {simResult.success ? (
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div>
                <h5 className="font-bold text-xs uppercase tracking-wider">{simResult.title}</h5>
                <p className="text-[11px] mt-0.5 leading-relaxed">{simResult.details}</p>
                {simResult.exceptionCode && (
                  <div className="text-[9px] font-mono bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded inline-block mt-1.5 font-semibold">
                    EXCEPTION_CODE: {simResult.exceptionCode}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">Checked Master Specifications:</span>
              <div className="space-y-1">
                {simResult.triggeredRules.map((rule, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 text-[11px] text-slate-700 bg-white border border-slate-100 px-2 py-1 rounded font-medium">
                    <span className={`w-1.5 h-1.5 rounded-full ${simResult.success ? "bg-emerald-500" : "bg-rose-500"}`} />
                    {rule}
                  </div>
                ))}
              </div>
            </div>

            {simResult.success && simResult.eventsPublished.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">Published Bus Events:</span>
                <div className="flex flex-wrap gap-1">
                  {simResult.eventsPublished.map((event, idx) => (
                    <span key={idx} className="text-[10px] font-mono font-bold bg-blue-50 border border-blue-200 text-blue-700 px-2 py-0.5 rounded">
                      ● {event}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-200 rounded-lg bg-white my-auto">
            <HelpCircle className="w-8 h-8 text-slate-300 mb-2" />
            <h5 className="text-xs font-bold text-slate-700 uppercase">Awaiting Action Payload</h5>
            <p className="text-[11px] text-slate-400 max-w-[200px] mt-1">
              Configure parameters in the form panels and click &apos;Run Rule Validator&apos; to process master data simulation.
            </p>
          </div>
        )}

        <div className="border-t border-slate-200 pt-3 mt-4">
          <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400 block mb-1">Simulation Diagnostic Logs:</span>
          <div className="bg-slate-950 text-emerald-400 font-mono text-[10px] p-2.5 rounded-lg border border-slate-900 max-h-[100px] overflow-y-auto leading-normal">
            <div>[SYSTEM_OK] FinMate Rules Engine initialized successfully.</div>
            <div>
              [ROLE_VERIFIED] Role context loaded for: {simUser.name} ({simUser.role})
            </div>
            {simResult && (
              <div className={simResult.success ? "text-emerald-300" : "text-rose-400"}>
                [{simResult.success ? "INFO_SUCCESS" : "EXCEPTION_RAISED"}] {simResult.title} - {simResult.exceptionCode || "NONE"}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
