import { format, parseISO, addDays, addWeeks, addMonths, addYears, startOfDay, setHours, setMinutes } from 'date-fns';
import { zonedTimeToUtc, utcToZonedTime } from 'date-fns-tz';
import { ParsedDate } from '../types/index.js';

export class DateParser {
  private timezone: string;

  constructor(timezone: string = 'America/New_York') {
    this.timezone = timezone;
  }

  /**
   * Parse natural language date expressions into Todoist-compatible formats
   */
  parseDate(dateString: string): ParsedDate {
    const normalized = dateString.toLowerCase().trim();
    
    try {
      // Handle recurring patterns
      if (this.isRecurring(normalized)) {
        return this.parseRecurringDate(normalized);
      }

      // Handle specific time patterns
      if (this.hasSpecificTime(normalized)) {
        return this.parseSpecificDateTime(normalized);
      }

      // Handle relative dates
      if (this.isRelativeDate(normalized)) {
        return this.parseRelativeDate(normalized);
      }

      // Handle absolute dates
      return this.parseAbsoluteDate(normalized);
    } catch (error) {
      throw new Error(`Unable to parse date: "${dateString}". Try formats like "tomorrow 5pm", "next Friday", or "Aug 22, 4pm"`);
    }
  }

  private isRecurring(dateString: string): boolean {
    const recurringPatterns = [
      'daily', 'every day', 'everyday',
      'weekly', 'every week', 'every week',
      'monthly', 'every month', 'every month',
      'yearly', 'every year', 'every year'
    ];
    return recurringPatterns.some(pattern => dateString.includes(pattern));
  }

  private hasSpecificTime(dateString: string): boolean {
    const timePatterns = [
      /\d{1,2}:\d{2}\s*(am|pm)/i,
      /\d{1,2}\s*(am|pm)/i,
      /\d{1,2}:\d{2}/,
      /morning/, /afternoon/, /evening/, /night/
    ];
    return timePatterns.some(pattern => pattern.test(dateString));
  }

  private isRelativeDate(dateString: string): boolean {
    const relativePatterns = [
      'today', 'tomorrow', 'yesterday',
      'next week', 'this week', 'last week',
      'next month', 'this month', 'last month',
      'next year', 'this year', 'last year'
    ];
    return relativePatterns.some(pattern => dateString.includes(pattern));
  }

  private parseRecurringDate(dateString: string): ParsedDate {
    let baseDate = new Date();
    let recurringPattern = '';

    if (dateString.includes('daily') || dateString.includes('every day')) {
      recurringPattern = 'every day';
      baseDate = addDays(baseDate, 1);
    } else if (dateString.includes('weekly') || dateString.includes('every week')) {
      recurringPattern = 'every week';
      baseDate = addWeeks(baseDate, 1);
    } else if (dateString.includes('monthly') || dateString.includes('every month')) {
      recurringPattern = 'every month';
      baseDate = addMonths(baseDate, 1);
    } else if (dateString.includes('yearly') || dateString.includes('every year')) {
      recurringPattern = 'every year';
      baseDate = addYears(baseDate, 1);
    }

    // Extract time if specified
    if (this.hasSpecificTime(dateString)) {
      baseDate = this.applyTimeToDate(baseDate, dateString);
    }

    const iso = baseDate.toISOString();
    const display = format(baseDate, 'EEE, MMM d, h:mm a');

    return {
      iso,
      display,
      isRecurring: true,
      recurringPattern
    };
  }

  private parseSpecificDateTime(dateString: string): ParsedDate {
    let baseDate = new Date();
    
    // Handle "tomorrow", "next week", etc.
    if (dateString.includes('tomorrow')) {
      baseDate = addDays(baseDate, 1);
    } else if (dateString.includes('next week')) {
      baseDate = addWeeks(baseDate, 1);
    } else if (dateString.includes('next month')) {
      baseDate = addMonths(baseDate, 1);
    } else if (dateString.includes('next year')) {
      baseDate = addYears(baseDate, 1);
    }

    // Apply specific time
    baseDate = this.applyTimeToDate(baseDate, dateString);

    const iso = baseDate.toISOString();
    const display = format(baseDate, 'EEE, MMM d, h:mm a');

    return {
      iso,
      display,
      isRecurring: false
    };
  }

  private parseRelativeDate(dateString: string): ParsedDate {
    let baseDate = new Date();

    if (dateString.includes('tomorrow')) {
      baseDate = addDays(baseDate, 1);
    } else if (dateString.includes('next week')) {
      baseDate = addWeeks(baseDate, 1);
    } else if (dateString.includes('next month')) {
      baseDate = addMonths(baseDate, 1);
    } else if (dateString.includes('next year')) {
      baseDate = addYears(baseDate, 1);
    } else if (dateString.includes('this week')) {
      // Keep current date
    } else if (dateString.includes('this month')) {
      // Keep current date
    } else if (dateString.includes('this year')) {
      // Keep current date
    }

    // Set to start of day for relative dates without specific time
    baseDate = startOfDay(baseDate);

    const iso = baseDate.toISOString();
    const display = format(baseDate, 'EEE, MMM d');

    return {
      iso,
      display,
      isRecurring: false
    };
  }

  private parseAbsoluteDate(dateString: string): ParsedDate {
    // Handle formats like "Aug 22", "August 22", "8/22", "8-22"
    let baseDate = new Date();
    
    // Try to parse common date formats
    const dateMatch = dateString.match(/(\w+)\s+(\d{1,2})/i);
    if (dateMatch) {
      const monthStr = dateMatch[1];
      const day = parseInt(dateMatch[2]);
      
      const monthMap: { [key: string]: number } = {
        'jan': 0, 'january': 0,
        'feb': 1, 'february': 1,
        'mar': 2, 'march': 2,
        'apr': 3, 'april': 3,
        'may': 4,
        'jun': 5, 'june': 5,
        'jul': 6, 'july': 6,
        'aug': 7, 'august': 7,
        'sep': 8, 'september': 8,
        'oct': 9, 'october': 9,
        'nov': 10, 'november': 10,
        'dec': 11, 'december': 11
      };

      const month = monthMap[monthStr.toLowerCase()];
      if (month !== undefined && day >= 1 && day <= 31) {
        baseDate = new Date(new Date().getFullYear(), month, day);
        
        // If the date has passed this year, set it to next year
        if (baseDate < new Date()) {
          baseDate = new Date(new Date().getFullYear() + 1, month, day);
        }
      }
    }

    // Apply time if specified
    if (this.hasSpecificTime(dateString)) {
      baseDate = this.applyTimeToDate(baseDate, dateString);
    } else {
      baseDate = startOfDay(baseDate);
    }

    const iso = baseDate.toISOString();
    const display = format(baseDate, 'EEE, MMM d, h:mm a');

    return {
      iso,
      display,
      isRecurring: false
    };
  }

  private applyTimeToDate(date: Date, timeString: string): Date {
    let resultDate = new Date(date);

    // Handle specific times like "5pm", "17:00", "5:30pm"
    const timeMatch = timeString.match(/(\d{1,2}):?(\d{2})?\s*(am|pm)?/i);
    if (timeMatch) {
      let hour = parseInt(timeMatch[1]);
      const minute = timeMatch[2] ? parseInt(timeMatch[2]) : 0;
      const period = timeMatch[3]?.toLowerCase();

      if (period === 'pm' && hour !== 12) {
        hour += 12;
      } else if (period === 'am' && hour === 12) {
        hour = 0;
      }

      resultDate = setHours(resultDate, hour);
      resultDate = setMinutes(resultDate, minute);
    }

    // Handle time periods
    if (timeString.includes('morning')) {
      resultDate = setHours(resultDate, 9);
      resultDate = setMinutes(resultDate, 0);
    } else if (timeString.includes('afternoon')) {
      resultDate = setHours(resultDate, 14);
      resultDate = setMinutes(resultDate, 0);
    } else if (timeString.includes('evening')) {
      resultDate = setHours(resultDate, 18);
      resultDate = setMinutes(resultDate, 0);
    } else if (timeString.includes('night')) {
      resultDate = setHours(resultDate, 20);
      resultDate = setMinutes(resultDate, 0);
    }

    return resultDate;
  }

  /**
   * Convert ISO date string to user-friendly display format
   */
  formatDisplayDate(isoDate: string): string {
    try {
      const date = parseISO(isoDate);
      return format(date, 'EEE, MMM d, h:mm a');
    } catch {
      return isoDate;
    }
  }

  /**
   * Get current date in ISO format
   */
  getCurrentDate(): string {
    return new Date().toISOString();
  }
}
