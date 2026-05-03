import { Loader2Icon } from "lucide-react"

import { cn } from "@lib/utils"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  // Remove string refs
  const { ref, ...rest } = props as any;
  const svgProps = { ...rest };
  if (ref && typeof ref !== "string") svgProps.ref = ref;
  return (
    <Loader2Icon
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...svgProps}
    />
  );
}

export { Spinner }
