// AdSense'in "bu sitede reklam satmaya kim yetkili" kaydı. Kimlik girilince kendiliğinden dolar.
import { ADS } from '../config/site.js';
export const GET = () => new Response(ADS.publisherId ? `google.com, ${ADS.publisherId.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n` : '# Reklam hesabı henüz bağlanmadı\n');
