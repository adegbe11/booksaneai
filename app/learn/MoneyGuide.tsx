import Link from 'next/link';
import Earnings from './Earnings';
import {money} from './money';
export default function MoneyGuide({slug}:{slug:string}){
 const i=money.findIndex(m=>m.slug===slug);
 return <>
 {i===0?<><p>A 300-page, black-ink paperback priced at $14.99 on Amazon.com earns about <strong>$4.39 per sale</strong> at regular trim. Printing costs $4.60. Change the page count or price below to see how much you could keep.</p>
 <Earnings/>
 <h2>What happens at $9.99?</h2>
 <p>For standard Amazon.com paperback sales, the rate changes from 50% to 60% at $9.99. Amazon applies the rate to the list price before subtracting printing costs. Here is the same 300-page regular paperback at three prices.</p>
 <table><thead><tr><th>List price</th><th>Rate</th><th>Per sale</th><th>100 sales</th></tr></thead><tbody>{[['$9.98','50%','$0.39','$39'],['$9.99','60%','$1.39','$139'],['$14.99','60%','$4.39','$439']].map(row=><tr key={row[0]}>{row.map(c=><td key={c}>{c}</td>)}</tr>)}</tbody></table>
 <p>The extra cent changes the rate on the entire price. That explains the dollar difference in royalties. Whether readers buy at the higher price is a separate question.</p>
 <h2>Can changing the book size save money?</h2>
 <p>In <Link href="/guides/how-many-pages-is-50000-words">our 50,000-word layout test</Link>, a 5 × 8 book occupied 204 pages and a 6 × 9 book occupied 147. Rounding the second count up to 148 gives estimated printing costs of $3.45 and $2.78. That’s about $67 saved across 100 copies at the same price.</p>
 <p>Both sizes are regular. Above 6.12 inches wide or 9 inches tall, Amazon uses large trim rates. A 300-page 8 × 10 book would cost $6.10 to print. Compare the final exported page counts before choosing a larger format.</p></>:i===1?<><p>In this example an author earns <strong>$4.39 on a $14.99 paperback</strong>. Selling 100 copies brings in $439 in royalties. If the author spent $500 preparing the book, they’re still $61 short of breaking even.</p>
 <h2>Compare 100 paid copies</h2>
 <p>These are hypothetical terms for one title. They are not industry averages or predictions of how many copies you will sell.</p>
 <ul><li><strong>Self-published paperback.</strong> At 60% of $14.99 less $4.60 printing, the rounded royalty is $4.39. That gives $439.</li>
 <li><strong>Self-published ebook.</strong> Suppose your store statement shows $3.40 after delivery charges. A hundred sales bring in $340. Check the actual royalty for each territory.</li>
 <li><strong>Traditional paperback.</strong> If a contract pays 8% of a $15 list price, that’s $1.20 per copy, or $120 credited. A contract based on publisher receipts uses a different starting figure. An outstanding advance can mean no new payment yet.</li></ul>
 <h2>What would it take to earn $1,000?</h2>
 <p>With $500 in project expenses, you need $1,500 in royalties. At $4.39 per copy, 341 sales bring in $1,496.99. The 342nd sale takes you past the goal. If you spend $1 acquiring each sale, the contribution drops to $3.39 and you need 443 copies.</p>
 <p>For a realistic monthly estimate, start with paid copies on your latest statement. Exclude free downloads and track subscription earnings separately. If you have no sales yet, compare 10, 50 and 100 copies as scenarios.</p>
 <Link href="/learn/kdp-royalty-calculator">Calculate your paperback earnings →</Link></>:<>
 <p>Your budget depends on which jobs you handle yourself. Here’s a <strong>$500 example budget</strong> for a text-only novel. Replace each amount with a quote before committing. These are sample spending limits, not market prices.</p>
 <h2>Build a budget for one edition</h2>
 <ul><li>Proofreading after self-editing · $300</li><li>Cover artwork and lettering · $150</li><li>Formatting your own files in BookSane · $0 in software fees</li><li>Printed proofs and delivery · $50</li></ul>
 <p>This example assumes the story has already been edited. Add separate rows for developmental editing, illustrations, identifiers, permissions and promotion where needed. Keep a second total for your own working hours.</p>
 <h2>Compare quotes on the same basis</h2>
 <p>For a 60,000-word manuscript, a quote of $0.01 per word comes to $600. A $450 fixed quote with a $200 second pass totals $650. Ask what each pass includes and whether the price covers revisions. A sample edit can reveal more than the headline rate.</p>
 <h2>How many copies cover the cost?</h2>
 <p>Divide fixed spending by the amount left from each sale. At $4.39 per copy, $500 takes 114 sales to recover. If you also spend $100 on a launch event, you need 137. Include the event in fixed costs only once.</p>
 <p>Use your actual page count and quotes in the <Link href="/learn/kdp-royalty-calculator">break-even calculator</Link>. Start with a proof before ordering copies for an event.</p></>}
 <h2>Check the rates before publishing</h2>
 <p>Review Amazon’s <a href="https://kdp.amazon.com/en_US/help/topic/G201834330">paperback royalties</a>, <a href="https://kdp.amazon.com/en_US/help/topic/G201834340">printing costs</a> and <a href="https://kdp.amazon.com/en_US/help/topic/G200644210">ebook royalties</a>. Other marketplaces use different prices and currencies.</p>
 </>}
