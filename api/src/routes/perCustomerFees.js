import { Router } from "express";
import { CustomerDailyFee } from "../models/customerDailyFee.js";

export const perCustomerFeesRouter = Router();

// GET /perCustomerFees
// פה שמתי את הפיווט
// תזכורת לעצמי להסביר את ה flow
perCustomerFeesRouter.get("/perCustomerFees", async (_req, res, next) => {
  try {
    //בתוך doc יש לי את כל הרשומות- תמיר
    const docs = await CustomerDailyFee.find(
      {},
      { _id: 0, date: 1, customer: 1, totalFees: 1 },
    )
      .sort({ date: 1, customer: 1 })
      .lean();//lean for performance, no mongoose document methods needed-tamir

      /*
      אני רוצה להסביר פה איך עובד מה שעשיתי פה
        קודם אני בונה רשימה של כל הלקוחות וכל התאריכים שקיימים במסד הנתונים
        הסיבה שאני משתמש ב set היא כדי למנוע כפילויות
        אחר כךבניתי מפת מפתחות שממפה תאריך למפה של לקוח לסכום העמלות שלו באותו תאריך
        לבסוף אני בונה את השורות של הפיווט על ידי מעבר על כל התאריכים
        ויצירת אובייקט שמכיל את התאריך ואת סכום העמלות לכל לקוח באותו תאריך
        אם ללקוח אין עמלות באותו תאריך, אני מאתחל את הערך ל 0

      */
    const customers = Array.from(new Set(docs.map((d) => d.customer))).sort();
    const dates = Array.from(new Set(docs.map((d) => d.date))).sort();


    /*
    למה Map
    אני משתמש ב Map כי היא מאפשרת גישה מהירה לערכים על ידי מפתחות
    וזה חשוב כאן כי אני צריך לגשת לסכום העמלות של כל לקוח עבור כל תאריך במהירות
    במקום להשתמש באובייקטים רגילים, Map מספקת ביצועים טובים יותר למקרים כאלה
    בנוסף, Map שומרת על סדר ההוספה של המפתחות, מה שיכול להיות שימושי אם נרצה לשמור על סדר מסוים בעת העיבוד
    */ 
    const byDate = new Map();
    for (const d of docs) {
      if (!byDate.has(d.date)) byDate.set(d.date, new Map());
      byDate.get(d.date).set(d.customer, d.totalFees);
    }
//פה בrows אני בונה את השורות של הפיווט

    const rows = dates.map((date) => {
      const row = { date };
      for (const customer of customers) row[customer] = 0.0;

      const perCustomer = byDate.get(date);
      if (perCustomer) {
        for (const [customer, totalFees] of perCustomer.entries()) {
          row[customer] = totalFees;
        }
      }

      return row;
    });

    res.json({ rows });
  } catch (err) {
    next(err);
  }
});
