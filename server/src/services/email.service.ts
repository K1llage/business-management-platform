type SendAppointmentCreatedEmailInput = {
  clientName: string;
  clientEmail: string;
  createdByName: string;
  createdByEmail: string;
  title: string;
  startTime: string;
  endTime: string;
  location?: string;
};

export const sendAppointmentCreatedEmail = async (
  input: SendAppointmentCreatedEmailInput
) => {
  console.log("=== APPOINTMENT CREATED EMAIL ===");
  console.log(`To: ${input.clientEmail}`);
  console.log(`Client: ${input.clientName}`);
  console.log(`Created by: ${input.createdByName} (${input.createdByEmail})`);
  console.log(`Title: ${input.title}`);
  console.log(`Start: ${input.startTime}`);
  console.log(`End: ${input.endTime}`);
  console.log(`Location: ${input.location ?? "N/A"}`);
  console.log("=================================");
};