import { PantheonClient } from '@pantheon-systems/pcc-react-sdk/server';

export const pantheonClient = new PantheonClient({
  siteId: process.env.PCC_SITE_ID!,
  token: process.env.PCC_TOKEN!,
});

export const COLLECTION_ID = process.env.PCC_COLLECTION_ID || 'Hb5wmJiWkamV52CMeBn2';
