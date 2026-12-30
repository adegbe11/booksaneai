import {PDFDocument,PDFName,PDFRef} from 'pdf-lib';

/** Strip interactive and document-level extras from the print interior only. */
export async function cleanInterior(input:Uint8Array){
 const pdf=await PDFDocument.load(input,{updateMetadata:false});
 for(const page of pdf.getPages())page.node.delete(PDFName.of('Annots'));
 for(const name of ['Outlines','Metadata','OpenAction'])pdf.catalog.delete(PDFName.of(name));
 const info=pdf.context.trailerInfo.Info;
 delete pdf.context.trailerInfo.Info;
 if(info instanceof PDFRef)pdf.context.delete(info);
 return pdf.save({useObjectStreams:false});
}

