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

const schema = z.object({
  nombre: z.string().min(1, "Introduce tu nombre"),
  email: z.string().email("Introduce un email válido"),
  password: z.string().min(6, "Mínimo 6 caracteres")
});
type FormValues = z.infer<typeof schema>;

export function RegisterPage() {
  const { signUp } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema)
  });

  async function onSubmit(values: FormValues) {
    setServerError(null);
    const { error } = await signUp(values.email, values.password, values.nombre);
    if (error) setServerError(error);
    else setSent(true);
  }

  if (sent) {
    return (
      <AuthLayout title="Revisa tu email" subtitle="Te hemos enviado un enlace de verificación.">
        <div className="flex flex-col items-center gap-3 text-center py-4">
          <MailCheck className="h-10 w-10 text-primary" />
          <p className="text-sm text-muted-foreground">
            Confirma tu cuenta desde el correo que acabamos de enviarte para poder iniciar sesión.
          </p>
          <Link to="/login" className="text-sm text-primary hover:underline mt-2">Volver al inicio de sesión</Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Crea tu cuenta" subtitle="Empieza a registrar tu tiempo en segundos.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label htmlFor="nombre">Nombre</Label>
          <Input id="nombre" placeholder="Tu nombre" {...register("nombre")} />
          {errors.nombre && <p className="text-xs text-destructive mt-1">{errors.nombre.message}</p>}
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="tu@email.com" {...register("email")} />
          {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <Label htmlFor="password">Contraseña</Label>
          <Input id="password" type="password" placeholder="Mínimo 6 caracteres" {...register("password")} />
          {errors.password && <p className="text-xs text-destructive mt-1">{errors.password.message}</p>}
        </div>

        {serverError && <p className="text-sm text-destructive">{serverError}</p>}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Crear cuenta
        </Button>
      </form>

      <p className="text-sm text-muted-foreground text-center mt-6">
        ¿Ya tienes cuenta?{" "}
        <Link to="/login" className="text-primary hover:underline">Inicia sesión</Link>
      </p>
    </AuthLayout>
  );
}
