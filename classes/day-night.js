export class DayNightCycle {
  constructor() {
    // Starting values
    this.day = 1;
    this.isNight = false;

    // Duration in seconds
    this.dayLength = 1;
    this.nightLength = 1;

    this.timeLeft = this.dayLength;
  }


  update() {
    // Stop the cycle if Night 10 has been reached
    if (this.day === 10 && this.isNight) {
      return;
    }

    this.timeLeft -= dt();

    // Check if current period ended
    if (this.timeLeft <= 0) {
      if (!this.isNight) {
        // Switch to Night
        this.isNight = true;
        this.timeLeft = this.nightLength;
      } 
      else {
        // Switch to Day
        this.isNight = false;
        this.day++;
        this.timeLeft = this.dayLength;
      }
    }
  }


  getTimeText() {
    if (this.isNight) {
      return Night ${this.day};
    } 
    else {
      return Day ${this.day};
    }
  }
}