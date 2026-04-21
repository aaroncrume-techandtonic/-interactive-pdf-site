export interface SectionConfig {
  id: string;
  page: number;
  label: string;
  caption?: string;
  captionPosition?: 'left' | 'right';
}

export interface SectionsConfig {
  pdfPath: string;
  title: string;
  description?: string;
  sections: SectionConfig[];
}
