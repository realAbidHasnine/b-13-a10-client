import React from "react";

const Loading = () => {
  return (
    <div className="min-h-100 w-full flex flex-col items-center justify-center gap-3">
      {/* DaisyUI Loading Spinner Element */}
      <span className="loading loading-spinner loading-lg text-primary"></span>

      {/* Optional friendly text */}
      <p className="text-base-content/70 font-medium tracking-wide text-sm animate-pulse">
        Saving lives, one donation at a time...
      </p>
    </div>
  );
};

export default Loading;
