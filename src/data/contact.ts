export const resumeFilename = "Mohamed_Fayash_N_AI_Engineer_Resume.pdf";
export const resumeUrl = import.meta.env.BASE_URL + resumeFilename;

const emailSubject = "Opportunity or collaboration — Mohamed Fayash";
const emailBody =
  "Hi Mohamed Fayash,\n\nI came across your portfolio and would like to discuss a potential opportunity or collaboration.\n\nBest regards,\n";

export const contactMailto =
  "mailto:mohamedfayash35@gmail.com?subject=" +
  encodeURIComponent(emailSubject) +
  "&body=" +
  encodeURIComponent(emailBody);
