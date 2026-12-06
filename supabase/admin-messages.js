(function () {
  const client = window.ayhubsSupabase;
  const tableBody = document.getElementById("admin-messages-list");
  const unreadBadge = document.getElementById("admin-message-count");
  const messageStat = document.getElementById("stat-messages");
  const showArchivedToggle = document.getElementById("show-archived-messages");

  if (!client || !tableBody || !window.ayhubsAdminReady) {
    console.error("The admin message inbox could not initialize.");
    return;
  }

  function showMessage(message) {
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.className = "px-5 py-8 text-center font-body text-body-sm text-on-surface-variant";
    cell.textContent = message;
    tableBody.replaceChildren();

    const row = document.createElement("tr");
    row.appendChild(cell);
    tableBody.appendChild(row);
  }

  function addText(parent, tagName, text, className) {
    const element = document.createElement(tagName);
    element.textContent = text;
    if (className) element.className = className;
    parent.appendChild(element);
    return element;
  }

  function createAction(label, className, handler) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.className = className;
    button.addEventListener("click", handler);
    return button;
  }

  function formatTimestamp(value) {
    const timestamp = new Date(value);
    if (Number.isNaN(timestamp.getTime())) return "Unknown time";

    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(timestamp);
  }

  function updateUnreadBadge(messages) {
    if (!unreadBadge) return;
    const count = messages.filter(function (message) {
      return !message.is_read && !message.archived_at;
    }).length;

    unreadBadge.textContent = String(count);
    unreadBadge.classList.toggle("hidden", count === 0);
  }

  async function updateMessage(message, changes) {
    try {
      const { error } = await client
        .from("contact_messages")
        .update(changes)
        .eq("id", message.id);

      if (error) throw error;
      await loadMessages();
    } catch (error) {
      console.error("Could not update contact message:", error.message || error);
      window.alert("The message could not be updated. Please try again.");
    }
  }

  function renderMessages(messages) {
    updateUnreadBadge(messages);
    if (messageStat) messageStat.textContent = String(messages.length);
    const showArchived = Boolean(showArchivedToggle && showArchivedToggle.checked);
    const visibleMessages = messages.filter(function (message) {
      return showArchived || !message.archived_at;
    });

    tableBody.replaceChildren();
    if (!visibleMessages.length) {
      showMessage(showArchived
        ? "No archived messages."
        : "No messages yet. New contact form submissions will appear here.");
      return;
    }

    visibleMessages.forEach(function (message) {
      const row = document.createElement("tr");
      row.className = "align-top";

      const senderCell = document.createElement("td");
      senderCell.className = "px-5 py-4 font-body text-body-sm text-on-surface";
      addText(senderCell, "div", message.name, "font-medium");
      addText(senderCell, "a", message.email, "mt-1 block text-primary hover:underline break-all");
      senderCell.lastChild.href = "mailto:" + message.email;
      row.appendChild(senderCell);

      const messageCell = document.createElement("td");
      messageCell.className = "px-5 py-4 font-body text-body-sm text-on-surface-variant";
      addText(messageCell, "div", message.subject, "font-medium text-on-surface");
      const details = document.createElement("details");
      details.className = "mt-2";
      addText(details, "summary", "View message", "cursor-pointer text-primary");
      addText(details, "p", message.message, "mt-2 whitespace-pre-wrap break-words");
      messageCell.appendChild(details);
      row.appendChild(messageCell);

      const receivedCell = document.createElement("td");
      receivedCell.className = "px-5 py-4 font-body text-body-sm text-on-surface-variant whitespace-nowrap";
      const receivedTime = addText(receivedCell, "time", formatTimestamp(message.created_at));
      receivedTime.dateTime = message.created_at;
      row.appendChild(receivedCell);

      const statusCell = document.createElement("td");
      statusCell.className = "px-5 py-4";
      const status = addText(
        statusCell,
        "span",
        message.archived_at ? "Archived" : (message.is_read ? "Read" : "Unread"),
        "px-2.5 py-1 rounded-full bg-surface-container-high text-primary font-label text-label-md"
      );
      if (message.is_read && !message.archived_at) status.classList.add("text-success");
      row.appendChild(statusCell);

      const actionsCell = document.createElement("td");
      actionsCell.className = "px-5 py-4 text-right whitespace-nowrap";
      const actions = document.createElement("div");
      actions.className = "flex flex-col items-end gap-2";

      const replyLink = addText(actions, "a", "Reply", "font-label text-label-md text-primary hover:underline");
      replyLink.href = "mailto:" + message.email
        + "?subject=" + encodeURIComponent("Re: " + message.subject)
        + "&body=" + encodeURIComponent("\n\n--- Original message ---\n" + message.message);
      replyLink.setAttribute("aria-label", "Reply to " + message.name);

      if (!message.is_read && !message.archived_at) {
        actions.appendChild(createAction(
          "Mark read",
          "font-label text-label-md text-on-surface-variant hover:text-primary",
          function () { updateMessage(message, { is_read: true }); }
        ));
      }

      actions.appendChild(createAction(
        message.archived_at ? "Restore" : "Archive",
        "font-label text-label-md text-on-surface-variant hover:text-primary",
        function () {
          updateMessage(message, { archived_at: message.archived_at ? null : new Date().toISOString() });
        }
      ));

      actionsCell.appendChild(actions);
      row.appendChild(actionsCell);
      tableBody.appendChild(row);
    });
  }

  async function loadMessages() {
    showMessage("Loading messages...");
    try {
      const { data, error } = await client
        .from("contact_messages")
        .select("id, name, email, subject, message, is_read, archived_at, created_at")
        .order("created_at", { ascending: false });

      if (error) throw error;
      renderMessages(data || []);
    } catch (error) {
      console.error("Could not load contact messages:", error.message || error);
      showMessage("Messages could not be loaded. Refresh the page to try again.");
    }
  }

  if (showArchivedToggle) {
    showArchivedToggle.addEventListener("change", loadMessages);
  }

  window.ayhubsAdminReady.then(function (user) {
    if (user) return loadMessages();
  }).catch(function (error) {
    console.error("Could not verify access to contact messages:", error);
  });
})();
