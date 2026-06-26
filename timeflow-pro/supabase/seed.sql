-- =========================================================
-- TIMEFLOW PRO — DATOS DE EJEMPLO
-- =========================================================
-- Este script NO se ejecuta solo. Pasos:
-- 1. Crea tu usuario desde la app (pantalla de Registro) o desde
--    Authentication > Users en el panel de Supabase.
-- 2. Copia su UUID (columna "id" en Authentication > Users).
-- 3. Sustituye TODOS los 'REEMPLAZA_CON_TU_USER_ID' de este archivo
--    por ese UUID.
-- 4. Ejecuta este script en el SQL Editor de Supabase.
-- =========================================================

do $$
declare
  v_user_id uuid := 'REEMPLAZA_CON_TU_USER_ID';
  v_project_dev uuid := uuid_generate_v4();
  v_project_marketing uuid := uuid_generate_v4();
  v_project_cliente uuid := uuid_generate_v4();
  v_tag_dev uuid;
  v_tag_reunion uuid;
  v_tag_diseno uuid;
  v_session uuid;
begin
  -- Proyectos
  insert into public.projects (id, user_id, nombre, descripcion, color, icono, cliente, presupuesto, estado)
  values
    (v_project_dev, v_user_id, 'Timeflow Pro', 'Desarrollo del producto interno', '#6E56CF', 'code', null, 8000, 'activo'),
    (v_project_marketing, v_user_id, 'Campaña Q3', 'Lanzamiento de campaña de marketing', '#F59E0B', 'megaphone', 'Acme Corp', 3000, 'activo'),
    (v_project_cliente, v_user_id, 'Rediseño Web Cliente', 'Proyecto facturable por horas', '#22C55E', 'briefcase', 'Nova Studio', 5200, 'pausado');

  -- Etiquetas
  insert into public.tags (id, user_id, nombre, color) values
    (uuid_generate_v4(), v_user_id, 'Desarrollo', '#6E56CF') returning id into v_tag_dev;
  insert into public.tags (id, user_id, nombre, color) values
    (uuid_generate_v4(), v_user_id, 'Reunión', '#0EA5E9') returning id into v_tag_reunion;
  insert into public.tags (id, user_id, nombre, color) values
    (uuid_generate_v4(), v_user_id, 'Diseño', '#EC4899') returning id into v_tag_diseno;

  -- Sesiones de los últimos 7 días
  for i in 0..6 loop
    insert into public.time_sessions (id, user_id, project_id, start_time, end_time, notes)
    values (
      uuid_generate_v4(),
      v_user_id,
      case when i % 3 = 0 then v_project_dev when i % 3 = 1 then v_project_marketing else v_project_cliente end,
      now() - (i || ' days')::interval - interval '3 hours',
      now() - (i || ' days')::interval,
      'Sesión de ejemplo día ' || i
    )
    returning id into v_session;

    insert into public.session_tags (session_id, tag_id)
    values (v_session, case when i % 2 = 0 then v_tag_dev else v_tag_reunion end);
  end loop;

end $$;
