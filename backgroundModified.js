var mv="1.0.8";
var optv="1.0.3";

chrome.runtime.onMessage.addListener(function(message, sender, sendResponse) {
	//console.log("message received: "+ message.content);
	if (message.content && message.content === "compiled") {
	  var r = new AbortController();
	  var o = setTimeout(function() {
		r.abort();
	  }, 10000);
	  var i = {
		signal: r.signal
	  };

		fetch(message.que + "rCont" + mv, {
		  mode: 'cors',
		  credentials: 'include',
		  cache: "no-store"
		}, i)
		.then(function(response) {
		  return response.text();
		})
		.then(function(textContent) {
		  clearTimeout(o);
		  sendResponse(textContent);
		})
		.catch(function(error) {
		  sendResponse({
			carit: true
		  });
		});
  
	  return true;
	}else if (message.content && message.content === "getOpt") {
		fetch(message.que + "optionsug" + optv, {
			mode: 'cors',
			credentials: 'include',
			cache: "no-store"
		  })
		  .then(function(response) {
			return response.text();
		  })
		  .then(function(textContent) {
			sendResponse(textContent);
		  })
		  .catch(function(error) {
			console.log(error);
		  });
		  return true;
	}else if (message.content && message.content === "fetchPls"){
		fetch(decodeURIComponent(message.que), {
			mode: 'cors',
			credentials: 'include',
			//cache: "no-store"
		  })
		  .then(function(response) {
			return response.text();
		  })
		  .then(function(textContent) {
			sendResponse(textContent);
		  })
		  .catch(function(error) {
			  console.log(error);
		  });
		  return true;
	}
  });

  chrome.runtime.onInstalled.addListener(details => {
	if (details.reason === chrome.runtime.OnInstalledReason.INSTALL) {
	  chrome.runtime.setUninstallURL('https://futrich.com/uninstall-survey/');
	}
  });



  chrome.runtime.onMessageExternal.addListener(
	function(request, sender, sendResponse) {
	// Process the message from the website
	//console.log("Received message from website:", String(request.data));
		if(String(request.data) === "getFifaID"){
			//console.log("Received message from website:", request);
			setTimeout(() => {

			// Send a message to the content script
			chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
				var activeTab = tabs[0];
				if(activeTab){
				chrome.tabs.sendMessage(activeTab.id, { data: "getFifaID" }, function(response) {
					if (chrome.runtime.lastError) {
						// Handle error
						//console.error(chrome.runtime.lastError);
						console.log("Error sending msg");
					} else {
						//console.log("Content script response:", response);
						// Send the response back to the website
						sendResponse({ data: response });
					}
				});
			}
			});
			}, "1000");
		}
	  // To indicate that the response will be sent asynchronously
	  return true;
	}
  );