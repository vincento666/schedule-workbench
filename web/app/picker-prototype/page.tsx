// Three variants of a custom date/time picker, switchable via ?variant=, throwaway prototype for slice-005 follow-up.
import { PickerPrototype } from "./picker-prototype";

export default async function PickerPrototypePage({
  searchParams,
}: {
  searchParams: Promise<{ variant?: string }>;
}) {
  const { variant = "a" } = await searchParams;
  return <PickerPrototype variant={variant} />;
}
