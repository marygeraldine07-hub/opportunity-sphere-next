import EditOpportunityForm from "./EditOpportunityForm";

export const instant = false;

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditOpportunityPage({
  params,
}: PageProps) {
  const { id } = await params;

  return <EditOpportunityForm id={id} />;
}