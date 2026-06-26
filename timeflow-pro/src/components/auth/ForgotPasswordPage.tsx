import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, MailCheck } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

const schema = z.object({ email: z.string().email("Introduce un email válido") });
type FormValues = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema)
  });

  async function onSubmit(values: FormValues) {
    setServerError(null);
    const { error } = await resetPassword(values.email);
    if (error) setServerError(error);
    else setSent(true);
  }

  if (sent) {
    return (
      <AuthLayout title="Revisa tu email" subtitle="Te hemos enviado instrucciones para restablecer tu contraseña.">
        <div className="flex flex-col items-center gap-3 text-center py-4">
          <MailCheck className="h-10 w-10 text-primary" />
          <Link to="/login" className="text-sm text-primary hover:underline mt-2">Volver al inicio de sesión</Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Recupera tu contraseña" subtitle="Te enviaremos un enlace para crear una nueva.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="tu@email.com" {...register("email")} />
          {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
        </div>
        {serverError && <p className="text-sm text-destructive">{serverError}</p>}
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Enviar enlace
        </Button>
      </form>
      <p className="text-sm text-muted-foreground text-center mt-6">
        <Link to="/login" className="text-primary hover:underline">Volver al inicio de sesión</Link>
      </p>
    </AuthLayout>
  );
}
