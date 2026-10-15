export type Opportunity = {
  id: string | number;
  title: string;
  organization: string | null;
  category: string[] | string | null;
  country: string | null;
  field: string[] | string | null;
  study_level: string[] | string | null;
  funding: string | null;
  deadline: string | null;
  description: string | null;
  application_link: string | null;
  image_url: string | null;
  featured: boolean | null;
  created_at: string | null;
  slug: string | null;
};
