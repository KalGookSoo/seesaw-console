import * as React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Alert, type AlertState } from '@/services/alert';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';

export function AlertProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<AlertState>({
    isOpen: false,
    title: '',
    message: '',
    buttons: []
  });

  React.useEffect(() => {
    Alert._subscribe(setState);
  }, []);

  const handleClose = () => {
    Alert.close();
  };

  const handleAction = (onPress?: () => void) => {
    if (onPress) onPress();
    handleClose();
  };

  return (
    <>
      {children}
      <AlertDialog open={state.isOpen} onOpenChange={(open) => !open && handleClose()}>
        <AlertDialogContent className="max-w-[400px]">
          <AlertDialogHeader>
            <AlertDialogTitle>{state.title}</AlertDialogTitle>
            {state.message && (
              <AlertDialogDescription className="whitespace-pre-wrap text-foreground/80">
                {state.message}
              </AlertDialogDescription>
            )}
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-4">
            {state.buttons?.map((btn, i) => {
              const isCancel = btn.style === 'cancel' || btn.variant === 'outline' || btn.variant === 'ghost';
              
              if (isCancel) {
                return (
                  <AlertDialogCancel
                    key={i}
                    onClick={() => handleAction(btn.onPress)}
                    className="mt-0"
                  >
                    {btn.text}
                  </AlertDialogCancel>
                );
              }

              return (
                <AlertDialogAction
                  key={i}
                  onClick={() => handleAction(btn.onPress)}
                  className={cn(
                    btn.variant === 'destructive' && "bg-destructive text-destructive-foreground hover:bg-destructive/90",
                    btn.variant === 'secondary' && "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                  )}
                >
                  {btn.text}
                </AlertDialogAction>
              );
            })}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
