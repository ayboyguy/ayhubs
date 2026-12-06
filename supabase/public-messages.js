(function () {
  const client = window.ayhubsSupabase;
  const forms = document.querySelectorAll("[data-contact-message-form]");

  if (!forms.length) return;

  if (!client) {
    forms.forEach(function (form) {
      const status = form.querySelector("[data-contact-message-status]");
      if (status) {
        status.textContent = "The contact form is temporarily unavailable. Please use one of the social links instead.";
        status.dataset.state = "error";
      }
      form.addEventListener("submit", function (event) { event.preventDefault(); });
    });
    console.error("Supabase client is unavailable; contact messages cannot be submitted.");
    return;
  }

  forms.forEach(function (form) {
    const status = form.querySelector("[data-contact-message-status]");
    const submitButton = form.querySelector('button[type="submit"]');

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const values = new FormData(form);
      const message = {
        name: String(values.get("name") || "").trim(),
        email: String(values.get("email") || "").trim(),
        subject: String(values.get("subject") || "").trim(),
        message: String(values.get("message") || "").trim()
      };

      if (status) {
        status.textContent = "Sending your message...";
        status.dataset.state = "pending";
      }
      if (submitButton) submitButton.disabled = true;

      try {
        const { error } = await client.from("contact_messages").insert(message);
        if (error) {
          console.error("Could not submit contact message:", error.message);
          if (status) {
            status.textContent = "Your message could not be sent right now. Please try again or use one of the social links.";
            status.dataset.state = "error";
          }
          return;
        }

        form.reset();
        if (status) {
          status.textContent = "Message sent. Thanks for reaching out — I’ll get back to you.";
          status.dataset.state = "success";
        }
      } catch (error) {
        console.error("Could not submit contact message:", error);
        if (status) {
          status.textContent = "Your message could not be sent right now. Please try again or use one of the social links.";
          status.dataset.state = "error";
        }
      } finally {
        if (submitButton) submitButton.disabled = false;
      }
    });
  });
})();
