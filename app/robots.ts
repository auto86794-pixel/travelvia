import type {MetadataRoute} from 'next';
import {base} from './seo';
export default function robots():MetadataRoute.Robots {return {rules:{userAgent:'*',allow:'/',disallow:['/admin','/api/','/fiok']},sitemap:base+'/sitemap.xml'};}
