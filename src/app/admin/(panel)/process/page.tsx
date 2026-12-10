import { AdminPageHeader } from "@/components/admin-panel-shell";
import { AdminHomeProcessForm } from "@/components/admin-home-process-form";
import { getHomeProcess } from "@/lib/home-process";

export default async function AdminProcessPage() {
  const content = await getHomeProcess();

  return (
    <>
      <AdminPageHeader
        title="Процесс работы"
        description="Блок на главной: вступление, пять этапов и фотографии справа."
      />
      <AdminHomeProcessForm
        key={content.steps.map((step) => `${step.id}-${step.image}`).join("|")}
        initial={content}
      />
    </>
  );
}
