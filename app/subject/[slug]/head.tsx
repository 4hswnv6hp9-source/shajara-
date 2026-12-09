import { categories } from "../../../lib/articles";

export function generateStaticParams(){return categories.map(([,slug])=>({slug}))}
export function generateMetadata({params}:{params:{slug:string}}){const c=categories.find(([,slug])=>slug===params.slug);return {title: c?`${c[0]} — The Knowledge Library`:"Subjects — The Knowledge Library"}}
