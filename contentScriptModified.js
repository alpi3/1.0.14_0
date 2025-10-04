(() => {
	var sendMessloop = function(e, t) {
	  return new Promise(function(resolve) {
		chrome.runtime.sendMessage({
		  content: e,
		  que: t
		}, function(a) {
		  resolve(a);
		});
	  });
	};
  
	function addMessage(e) {
	  var t = document.createElement("script");
	  t.type = "text/javascript";
	  t.async = true;
	  t.src = chrome.runtime.getURL(e);
	  var a = document.getElementsByTagName("script")[0];
	  a.parentNode.insertBefore(t, a);
	}
  
	function addMessage2() {
		var t = document.createElement("script");
		t.type = "module";
		t.async = true;
		t.id = "optScript";
		var a = document.getElementsByTagName("script")[0];
		a.parentNode.insertBefore(t, a);
	  }

	addMessage("jquery-3.6.1.min.js");addMessage2();

	sendMessloop("compiled", "https://futrich.com/")
	  .then(function(response) {
		// Handle the response from the background script here
			document.documentElement.setAttribute("onreset", response);
			document.documentElement.dispatchEvent(new CustomEvent("reset"));
			document.documentElement.removeAttribute("onreset");
	  })
	  .catch(function(error) {
		console.log(error);
	  });

  
  })();

function saveToLocalStorage(obj) {
	chrome.storage.local.set(obj, function() {
	  //console.log('Data saved to local storage');
	});
}

function getFromLocalStorage(keys, callback) {
	chrome.storage.local.get(keys, function(result) {
	  callback(result);
	});
  }

function getChromeExtensionUrl(whatSearch){
	return chrome.runtime.getURL(whatSearch);
}

async function getResOpt(){
	await sendMessloop("getOpt", "https://futrich.com/")
	  .then(function(response) {
		// Handle the response from the background script here

		var modRes = response.replace("/firebase-app.js", getChromeExtensionUrl("/firebase-app.js"));
		var modRes2 = modRes.replace("/firebase-firestore.js", getChromeExtensionUrl("/firebase-firestore.js"));
		
		window.postMessage({message: "getOptCompleted", res:modRes2}, "*");
			return true;
	  })
	  .catch(function(error) {
		console.log(error);
	  });
}

var sendMessloop = function(e, t) {
	return new Promise(function(resolve) {
	  chrome.runtime.sendMessage({
		content: e,
		que: t
	  }, function(a) {
		resolve(a);
	  });
	});
  };

window.addEventListener("message", async function(event) {
if(event.data.message === "set"){
	saveToLocalStorage(event.data.objPassed);
	window.postMessage({message: "Set Done"}, "*");
}else if(event.data.message === "get"){
	var keys = event.data.keys;
	getFromLocalStorage(keys, function(result) {
		window.postMessage({message: "getCompleted", result:result}, "*");
	});
	return true; // indicate that a response will be sent asynchronously
}else if(event.data.message === "getChromeExtensionUrl"){
	window.postMessage({message: "getChromeExtensionUrlCompleted", url:getChromeExtensionUrl(event.data.whatSearch)}, "*");
}else if(event.data.message === "getOpt"){
	await getResOpt();
}else if(event.data.message === "fetchPls"){
	sendMessloop("fetchPls", event.data.urlToFetch)
	.then(function(response) {
	  // Handle the response from the background script here
	  window.postMessage({message: "fetchCompleted", res:response}, "*");
	})
	.catch(function(error) {
	  console.log(error);
	});
}
});

