import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile"

export function usePetsScreen() {
  const isMobile = useIsMobile();
  return {
    isMobile
  }
}