import Link from "next/link";
import { SITE } from "@/lib/data/site";
import { bnNum } from "@/lib/bn";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="cols">
          <div className="fbrand">
            <img src="/logo.png" alt="" width={64} height={64} />
            <div>
              <b>{SITE.nameBn}</b>
              <p>কারিগরি শিক্ষা অধিদপ্তরের অধীন একটি সরকারি কারিগরি শিক্ষাপ্রতিষ্ঠান।</p>
              <p style={{ marginTop: 8 }}>{SITE.address}</p>
            </div>
          </div>
          <div><h5>শিক্ষার্থী</h5><ul>
            <li><Link href="/results">মিডটার্ম রেজাল্ট</Link></li>
            <li><Link href="/syllabus">মিডটার্ম সিলেবাস</Link></li>
            <li><Link href="/notices">নোটিশ বোর্ড</Link></li>
            <li><Link href="/academic">একাডেমিক তথ্য</Link></li>
          </ul></div>
          <div><h5>প্রতিষ্ঠান</h5><ul>
            <li><Link href="/technologies">টেকনোলজিসমূহ</Link></li>
            <li><Link href="/teachers">শিক্ষকমণ্ডলী</Link></li>
            <li><Link href="/hostel">হোস্টেল</Link></li>
            <li><Link href="/career">ক্যারিয়ার ও চাকরি</Link></li>
          </ul></div>
          <div><h5>সরকারি তথ্য</h5><ul>
            <li>সিটিজেন চার্টার</li>
            <li>তথ্য অধিকার</li>
            <li>অভিযোগ প্রতিকার ব্যবস্থা</li>
            <li><Link href="/admin">অ্যাডমিন</Link></li>
          </ul></div>
        </div>
        <div className="titleblock">
          <div><small>INSTITUTE</small><span>{SITE.nameBn}</span></div>
          <div><small>AUTHORITY</small><span>কারিগরি শিক্ষা অধিদপ্তর</span></div>
          <div><small>BOARD</small><span>বাংলাদেশ কারিগরি শিক্ষা বোর্ড</span></div>
          <div><small>SHEET</small><span>© {bnNum(new Date().getFullYear())}</span></div>
        </div>
      </div>
    </footer>
  );
}
