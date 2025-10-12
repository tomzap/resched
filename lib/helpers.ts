
export function reschedule(schedule : {date: Date, interval: number}) : Date {
    console.log(schedule.interval);
    let currentDate = new Date();
    const scheduledDate = schedule.date;
    if (scheduledDate.getDate() < currentDate.getDate()) {
      // before today - reschedule from today
      currentDate.setDate(currentDate.getDate() + schedule.interval);
    } else {
      // today and after - reschedule from schedule date
      currentDate.setDate(scheduledDate.getDate() + schedule.interval);
    }
    console.log(currentDate.toDateString());
    return currentDate;
}