// Made by Pack HQ from the garage-wolf pup rules. Do not edit by hand.
window.GARAGE = {
 "version": "1.0.4",
 "publicKey": "e357f7ef10565f7da9270494c67d74c14c24db060fe6fd707dd9c434676c1b38",
 "unlocks": [
  "garage-wolf",
  "garage-pocket"
 ],
 "buyUrl": "",
 "codes": [
  {
   "match": "P0300",
   "title": "Random misfire: more than one cylinder isn't firing right",
   "drive": "soon",
   "flash_stop": true,
   "causes": [
    {
     "job": "spark-plugs",
     "why": "Worn plugs are the #1 cause of misfires on high mileage engines."
    },
    {
     "job": "vacuum-leak",
     "why": "A big air leak makes every cylinder run lean."
    },
    {
     "job": "ignition-coil",
     "why": "One or more weak coils."
    },
    {
     "job": "fuel-pump-check",
     "why": "Low fuel pressure starves all cylinders."
    }
   ]
  },
  {
   "match": "P030([1-9])",
   "title": "Cylinder {1} is misfiring",
   "drive": "soon",
   "flash_stop": true,
   "causes": [
    {
     "job": "coil-swap-test",
     "why": "Free 15-minute test that tells you if it's the coil."
    },
    {
     "job": "ignition-coil",
     "why": "Coils are the most common single-cylinder misfire cause."
    },
    {
     "job": "spark-plugs",
     "why": "A worn or cracked plug on that cylinder."
    },
    {
     "job": "injector",
     "why": "A clogged or dead injector on that cylinder."
    }
   ]
  },
  {
   "match": "P0171|P0174",
   "title": "Engine running lean (too much air, not enough fuel){bank}",
   "drive": "ok",
   "causes": [
    {
     "job": "vacuum-leak",
     "why": "Cracked hoses let in air the computer can't measure. Most common cause."
    },
    {
     "job": "maf-clean",
     "why": "A dirty MAF under-reads the air coming in."
    },
    {
     "job": "pcv-valve",
     "why": "A cracked PCV hose is a classic hidden air leak."
    },
    {
     "job": "fuel-pump-check",
     "why": "Weak fuel pump or clogged filter."
    }
   ]
  },
  {
   "match": "P0172|P0175",
   "title": "Engine running rich (too much fuel){bank}",
   "drive": "ok",
   "causes": [
    {
     "job": "maf-clean",
     "why": "A dirty or failing MAF sensor."
    },
    {
     "job": "o2-upstream",
     "why": "A lazy upstream O2 sensor."
    },
    {
     "job": "injector",
     "why": "A leaking injector."
    }
   ]
  },
  {
   "match": "P0420|P0430",
   "title": "Catalytic converter not cleaning well enough{bank}",
   "drive": "ok",
   "causes": [
    {
     "job": "exhaust-leak",
     "why": "A leak near the sensors fools the test. Cheap to check."
    },
    {
     "job": "o2-downstream",
     "why": "A worn downstream O2 sensor can set this on a good cat."
    },
    {
     "job": "o2-upstream",
     "why": "A lazy upstream sensor upsets the test."
    },
    {
     "job": "catalytic-converter",
     "why": "Only after the cheaper checks. Also fix any misfire first or the new cat dies too."
    }
   ]
  },
  {
   "match": "P0455|P0457",
   "title": "Big leak in the fuel vapor (EVAP) system",
   "drive": "ok",
   "causes": [
    {
     "job": "gas-cap",
     "why": "Loose or bad gas cap. By far the most common cause."
    },
    {
     "job": "evap-purge-valve",
     "why": "A purge valve stuck open."
    },
    {
     "job": "evap-smoke-test",
     "why": "A cracked hose near the tank or canister."
    }
   ]
  },
  {
   "match": "P0442|P0456",
   "title": "Small leak in the fuel vapor (EVAP) system",
   "drive": "ok",
   "causes": [
    {
     "job": "gas-cap",
     "why": "A worn gas cap seal."
    },
    {
     "job": "evap-smoke-test",
     "why": "A tiny crack in a hose or seal."
    },
    {
     "job": "evap-purge-valve",
     "why": "A leaking purge valve."
    }
   ]
  },
  {
   "match": "P0440|P0441|P0443|P0446|P0449|P0496",
   "title": "Fuel vapor (EVAP) system valve or flow problem",
   "drive": "ok",
   "causes": [
    {
     "job": "evap-purge-valve",
     "why": "The purge valve is the usual suspect."
    },
    {
     "job": "wiring-check",
     "why": "Unplugged or corroded connector on the valve."
    },
    {
     "job": "evap-smoke-test",
     "why": "Vent valve or canister issue found by a smoke test."
    }
   ]
  },
  {
   "match": "P0128",
   "title": "Engine isn't warming up enough (thermostat)",
   "drive": "ok",
   "causes": [
    {
     "job": "coolant-check",
     "why": "Low coolant can confuse the sensor."
    },
    {
     "job": "thermostat",
     "why": "A thermostat stuck open is the usual cause."
    }
   ]
  },
  {
   "match": "P0217|P0118",
   "title": "Engine overheating or coolant temp reading too hot",
   "drive": "stop",
   "causes": [
    {
     "job": "coolant-check",
     "why": "Low coolant is the first thing to rule out. ENGINE COLD ONLY."
    },
    {
     "job": "wiring-check",
     "why": "A bad coolant temp sensor plug can read falsely hot."
    },
    {
     "job": "thermostat",
     "why": "A thermostat stuck closed."
    },
    {
     "job": "shop-only",
     "why": "Water pump or head gasket problems need a shop."
    }
   ]
  },
  {
   "match": "P0117|P0116|P0115",
   "title": "Coolant temperature sensor reading is off",
   "drive": "ok",
   "causes": [
    {
     "job": "wiring-check",
     "why": "Check the sensor plug and wire."
    },
    {
     "job": "coolant-check",
     "why": "Low coolant leaves the sensor in air."
    },
    {
     "job": "thermostat",
     "why": "Rule out a stuck thermostat."
    }
   ]
  },
  {
   "match": "P010[0-4]",
   "title": "Mass air flow (MAF) sensor problem",
   "drive": "ok",
   "causes": [
    {
     "job": "maf-clean",
     "why": "Cleaning fixes most MAF codes."
    },
    {
     "job": "vacuum-leak",
     "why": "A torn intake boot after the MAF."
    },
    {
     "job": "wiring-check",
     "why": "Loose MAF plug."
    }
   ]
  },
  {
   "match": "P01[3-6][0-9]",
   "title": "Oxygen (O2) sensor problem",
   "drive": "ok",
   "causes": [
    {
     "job": "wiring-check",
     "why": "Melted or unplugged O2 wire near the exhaust."
    },
    {
     "job": "exhaust-leak",
     "why": "An exhaust leak near the sensor."
    },
    {
     "job": "o2-upstream",
     "why": "If it's sensor 1 (before the cat)."
    },
    {
     "job": "o2-downstream",
     "why": "If it's sensor 2 (after the cat)."
    }
   ]
  },
  {
   "match": "P040[0-9]",
   "title": "Exhaust gas recirculation (EGR) problem",
   "drive": "ok",
   "causes": [
    {
     "job": "egr-clean",
     "why": "Carbon buildup is the usual cause."
    },
    {
     "job": "wiring-check",
     "why": "Check the EGR valve plug."
    },
    {
     "job": "egr-valve",
     "why": "If cleaning doesn't fix it."
    }
   ]
  },
  {
   "match": "P050[5-7]",
   "title": "Idle speed problem",
   "drive": "ok",
   "causes": [
    {
     "job": "throttle-clean",
     "why": "A dirty throttle body is the common cause."
    },
    {
     "job": "vacuum-leak",
     "why": "An air leak raises idle."
    }
   ]
  },
  {
   "match": "P001[0-4]|P002[0-4]|P052[0-4]",
   "title": "Variable valve timing (cam) problem",
   "drive": "soon",
   "causes": [
    {
     "job": "oil-change",
     "why": "Low or old oil sets these all the time. Check the dipstick now."
    },
    {
     "job": "vvt-solenoid",
     "why": "A sticky or clogged VVT solenoid."
    },
    {
     "job": "timing-check",
     "why": "A stretched timing chain if the rest checks out."
    }
   ]
  },
  {
   "match": "P001[5-9]",
   "title": "Cam and crank timing don't line up",
   "drive": "soon",
   "causes": [
    {
     "job": "oil-change",
     "why": "Check oil level and condition first."
    },
    {
     "job": "cam-crank-sensor",
     "why": "A failing cam or crank sensor."
    },
    {
     "job": "timing-check",
     "why": "A stretched chain or slipped belt. Don't ignore this one."
    }
   ]
  },
  {
   "match": "P033[5-9]|P034[0-9]",
   "title": "Crank or cam position sensor problem",
   "drive": "soon",
   "causes": [
    {
     "job": "wiring-check",
     "why": "Oil-soaked or loose plug."
    },
    {
     "job": "cam-crank-sensor",
     "why": "The sensor itself."
    }
   ]
  },
  {
   "match": "P032[5-9]|P033[0-4]",
   "title": "Knock sensor problem",
   "drive": "ok",
   "causes": [
    {
     "job": "wiring-check",
     "why": "Knock sensor wiring is the usual cause."
    },
    {
     "job": "shop-only",
     "why": "Many knock sensors sit under the intake manifold."
    }
   ]
  },
  {
   "match": "P0087|P0190|P0191",
   "title": "Fuel pressure problem",
   "drive": "soon",
   "causes": [
    {
     "job": "fuel-pump-check",
     "why": "Weak pump, clogged filter or bad pressure sensor."
    }
   ]
  },
  {
   "match": "P056[0-3]|P062[0-2]|P2503",
   "title": "Charging or battery voltage problem",
   "drive": "soon",
   "causes": [
    {
     "job": "battery",
     "why": "Test the battery first (free at most parts stores)."
    },
    {
     "job": "wiring-check",
     "why": "Corroded battery terminals or a loose ground."
    },
    {
     "job": "alternator",
     "why": "If running voltage is under 13.5 V."
    }
   ]
  },
  {
   "match": "P07[0-9][0-9]|P08[0-9][0-9]",
   "title": "Transmission problem",
   "drive": "soon",
   "causes": [
    {
     "job": "shop-only",
     "why": "Check the transmission fluid level if your car has a dipstick, then get a written diagnosis."
    }
   ]
  },
  {
   "match": "P060[0-9]|P061[0-9]",
   "title": "Engine computer (ECM) internal problem",
   "drive": "soon",
   "causes": [
    {
     "job": "battery",
     "why": "Low voltage can upset the computer. Test the battery first."
    },
    {
     "job": "shop-only",
     "why": "Computer replacement needs programming."
    }
   ]
  },
  {
   "match": "C00[3-5][0-9]|C0[0-9]{3}",
   "title": "ABS / wheel speed sensor problem",
   "drive": "soon",
   "brakes": true,
   "causes": [
    {
     "job": "wiring-check",
     "why": "Damaged sensor wire near the wheel is common."
    },
    {
     "job": "wheel-speed-sensor",
     "why": "The sensor itself."
    },
    {
     "job": "brake-check",
     "why": "Normal brakes still work, but ABS won't. Check pads and fluid."
    }
   ]
  },
  {
   "match": "B00[0-9][0-9]|B01[0-9][0-9]",
   "title": "Airbag (SRS) system problem",
   "drive": "soon",
   "airbag": true,
   "causes": [
    {
     "job": "shop-only",
     "why": "Airbags can fire and injure you. Don't unplug or test airbag parts yourself."
    }
   ]
  },
  {
   "match": "U0[0-9]{3}",
   "title": "Car computers aren't talking to each other",
   "drive": "soon",
   "causes": [
    {
     "job": "battery",
     "why": "Weak battery or bad terminals cause lots of communication codes."
    },
    {
     "job": "wiring-check",
     "why": "A loose plug on the module named in the code."
    },
    {
     "job": "shop-only",
     "why": "Network wiring faults need a shop scanner."
    }
   ]
  }
 ],
 "jobs": {
  "gas-cap": {
   "title": "Tighten or replace the gas cap",
   "diy": 1,
   "minutes": 5,
   "hours": 0.1,
   "parts": [
    {
     "name": "Gas cap (OEM-style, for your car)",
     "price": [
      12,
      30
     ]
    }
   ],
   "tools": [],
   "steps": [
    "Turn the car off. Open the fuel door and take the cap off.",
    "Look at the rubber seal. Cracked, flat or missing? Buy a new cap.",
    "Put it back on and turn until it clicks at least 3 times.",
    "Clear the code with /clear, then drive normally for 2-3 days. The light should stay off."
   ],
   "check": "Code stays gone after a few days of driving."
  },
  "evap-purge-valve": {
   "title": "Replace the EVAP purge valve (solenoid)",
   "diy": 2,
   "minutes": 30,
   "hours": 0.6,
   "parts": [
    {
     "name": "EVAP purge solenoid",
     "price": [
      20,
      70
     ]
    }
   ],
   "tools": [
    "screwdriver",
    "small socket set"
   ],
   "steps": [
    "Find the purge valve: a small plastic solenoid with 2 hoses and a plug, usually on top of the engine near the intake.",
    "Unplug the connector and pull both hoses off (note which goes where, take a photo).",
    "Unbolt or unclip it and swap in the new one. Hoses and plug back on.",
    "Clear the code and drive. EVAP tests can take a few days to finish."
   ],
   "check": "Readiness monitor for EVAP finishes and the code doesn't return."
  },
  "evap-smoke-test": {
   "title": "Find an EVAP leak (smoke test)",
   "diy": 4,
   "minutes": 60,
   "hours": 1.0,
   "parts": [
    {
     "name": "Hose / seal found by the test (varies)",
     "price": [
      5,
      60
     ]
    }
   ],
   "tools": [
    "smoke machine (rent or DIY)"
   ],
   "steps": [
    "Check the cheap things first: gas cap, then the hoses you can see near the tank and charcoal canister.",
    "A smoke test pushes visible smoke into the system to show the leak. Many parts stores rent smoke machines, or a shop does just this test for about one hour of labor.",
    "Replace whatever cracked hose, seal or valve the smoke points to."
   ],
   "check": "Smoke test shows no leak; code doesn't return."
  },
  "spark-plugs": {
   "title": "Replace the spark plugs",
   "diy": 2,
   "minutes": 60,
   "hours": 1.2,
   "parts": [
    {
     "name": "Spark plugs (set, iridium for most modern cars)",
     "price": [
      25,
      80
     ]
    }
   ],
   "tools": [
    "spark plug socket",
    "ratchet",
    "extension",
    "torque wrench",
    "dielectric grease"
   ],
   "steps": [
    "Engine cold. Disconnect the negative battery terminal.",
    "Remove the engine cover and the coil on each plug (one at a time, so nothing gets mixed up).",
    "Unscrew the old plug. Look at it: oily, white or black tips are clues worth a photo.",
    "Thread the new plug in BY HAND first, then torque it to spec (usually 13-20 ft-lb for aluminum heads; check the box).",
    "Coil back on with a dab of dielectric grease in the boot. Repeat for each cylinder."
   ],
   "check": "Engine idles smooth; misfire codes don't return.",
   "note": "V6 engines often hide the back 3 plugs under the intake. That makes it a diy 4 job."
  },
  "coil-swap-test": {
   "title": "Find the bad ignition coil (swap test)",
   "diy": 1,
   "minutes": 15,
   "hours": 0.3,
   "parts": [],
   "tools": [
    "socket for the coil bolt (usually 8 or 10 mm)"
   ],
   "steps": [
    "The misfire code tells you the cylinder (P0302 = cylinder 2).",
    "Swap that cylinder's coil with the one next to it (one bolt and one plug each).",
    "Clear codes and drive. If the misfire MOVES to the other cylinder (P0302 -> P0303), the coil is bad.",
    "If it stays on the same cylinder, it's the plug or the injector. Do the plug next."
   ],
   "check": "You know whether it's the coil, plug or injector, for free."
  },
  "ignition-coil": {
   "title": "Replace an ignition coil",
   "diy": 1,
   "minutes": 15,
   "hours": 0.4,
   "used": true,
   "parts": [
    {
     "name": "Ignition coil (one cylinder)",
     "price": [
      25,
      90
     ]
    }
   ],
   "tools": [
    "socket for the coil bolt"
   ],
   "steps": [
    "Unplug the coil, remove its bolt, pull it straight up.",
    "Dab of dielectric grease in the new boot, push it down onto the plug, bolt and plug back.",
    "Clear the code and drive."
   ],
   "check": "Misfire count for that cylinder stays at zero."
  },
  "maf-clean": {
   "title": "Clean the MAF sensor (and check the air filter)",
   "diy": 1,
   "minutes": 15,
   "hours": 0.3,
   "parts": [
    {
     "name": "MAF sensor cleaner spray",
     "price": [
      8,
      12
     ]
    },
    {
     "name": "Engine air filter (if dirty)",
     "price": [
      12,
      30
     ]
    }
   ],
   "tools": [
    "screwdriver",
    "security bit if needed"
   ],
   "steps": [
    "Find the MAF sensor in the air tube between the air box and the engine.",
    "Unplug it and remove its 2 screws. Pull it out gently; don't touch the tiny wires.",
    "Spray it with MAF cleaner ONLY (not brake or carb cleaner). Let it dry 10 minutes.",
    "Put it back. While you're there, look at the air filter: replace if dark."
   ],
   "check": "Fuel trims (see /live) come back near 0 at idle."
  },
  "vacuum-leak": {
   "title": "Find and fix a vacuum leak",
   "diy": 3,
   "minutes": 45,
   "hours": 1.0,
   "parts": [
    {
     "name": "Vacuum hose / PCV hose / intake gasket (whatever is cracked)",
     "price": [
      5,
      60
     ]
    }
   ],
   "tools": [
    "flashlight",
    "spray bottle of soapy water"
   ],
   "steps": [
    "Engine idling, listen for a hiss around the intake and hoses.",
    "Look for cracked or loose rubber hoses, especially the PCV hose and the big intake boot after the MAF.",
    "Watch /live fuel trims at idle: if they drop when you squeeze or block a hose, you found the area.",
    "Replace the cracked part. A smoke test finds hidden leaks fast."
   ],
   "check": "Idle fuel trims within about \u00b15%."
  },
  "pcv-valve": {
   "title": "Replace the PCV valve and hose",
   "diy": 2,
   "minutes": 20,
   "hours": 0.4,
   "parts": [
    {
     "name": "PCV valve",
     "price": [
      8,
      30
     ]
    },
    {
     "name": "PCV hose (if cracked)",
     "price": [
      8,
      30
     ]
    }
   ],
   "tools": [
    "pliers"
   ],
   "steps": [
    "Find the PCV valve on the valve cover (a small valve with a hose).",
    "Pull it out, shake it: it should rattle. No rattle or oily gunk = replace.",
    "Check the hose for cracks and replace if soft or split."
   ],
   "check": "Valve rattles; no hissing hose."
  },
  "o2-upstream": {
   "title": "Replace the upstream O2 sensor (before the catalytic converter)",
   "diy": 2,
   "minutes": 30,
   "hours": 0.6,
   "parts": [
    {
     "name": "Upstream O2 / air-fuel sensor",
     "price": [
      35,
      150
     ]
    }
   ],
   "tools": [
    "O2 sensor socket",
    "penetrating oil",
    "ratchet"
   ],
   "steps": [
    "Engine slightly warm (not hot) makes it easier to loosen.",
    "Unplug the sensor, spray penetrating oil, remove it with an O2 socket.",
    "New sensors come with anti-seize on the threads. Thread in by hand, snug it, plug it in."
   ],
   "check": "Code doesn't return; sensor voltage switches fast in /live."
  },
  "o2-downstream": {
   "title": "Replace the downstream O2 sensor (after the catalytic converter)",
   "diy": 2,
   "minutes": 30,
   "hours": 0.6,
   "parts": [
    {
     "name": "Downstream O2 sensor",
     "price": [
      30,
      110
     ]
    }
   ],
   "tools": [
    "O2 sensor socket",
    "penetrating oil",
    "ratchet",
    "jack + jack stands"
   ],
   "steps": [
    "Car safely on jack stands (never only a jack).",
    "Unplug and remove the sensor behind the catalytic converter.",
    "Thread the new one in by hand, snug, plug in."
   ],
   "check": "Code doesn't return after a few drives."
  },
  "exhaust-leak": {
   "title": "Check for an exhaust leak before the sensors",
   "diy": 3,
   "minutes": 30,
   "hours": 0.5,
   "parts": [
    {
     "name": "Exhaust gasket or flange repair",
     "price": [
      10,
      60
     ]
    }
   ],
   "tools": [
    "flashlight",
    "jack + jack stands"
   ],
   "steps": [
    "Cold engine: start it and listen for ticking or puffing near the manifold and pipe joints.",
    "Look for black soot marks at joints. A leak in front of an O2 sensor fools it.",
    "Replace the gasket at the leaking joint."
   ],
   "check": "No ticking; O2 readings steady."
  },
  "catalytic-converter": {
   "title": "Replace the catalytic converter",
   "diy": 4,
   "minutes": 120,
   "hours": 1.5,
   "used": false,
   "parts": [
    {
     "name": "Catalytic converter (must be legal for your state: CARB in CA/NY/etc.)",
     "price": [
      150,
      1200
     ]
    }
   ],
   "tools": [
    "jack + jack stands",
    "penetrating oil",
    "socket set",
    "O2 sensor socket"
   ],
   "steps": [
    "Do the cheaper checks FIRST: exhaust leaks, the O2 sensors, misfires. A failing cat is often caused by a misfire that was never fixed.",
    "If it truly is the cat: car on stands, soak bolts with penetrating oil, swap the sensors over, unbolt and replace.",
    "Many cars need a direct-fit cat; welded ones are a shop job."
   ],
   "check": "P0420/P0430 doesn't return after a week of driving.",
   "note": "Used cats are a bad idea (worn out, and theft-related in many areas)."
  },
  "thermostat": {
   "title": "Replace the thermostat",
   "diy": 3,
   "minutes": 90,
   "hours": 1.2,
   "parts": [
    {
     "name": "Thermostat + gasket",
     "price": [
      15,
      60
     ]
    },
    {
     "name": "Coolant (correct type for your car)",
     "price": [
      15,
      35
     ]
    }
   ],
   "tools": [
    "socket set",
    "drain pan",
    "funnel"
   ],
   "steps": [
    "ENGINE COLD. Never open a hot radiator.",
    "Drain some coolant below the thermostat level.",
    "Remove the thermostat housing (follow the upper radiator hose to the engine), swap thermostat and gasket.",
    "Refill with the right coolant and bleed air out (run with heater on full, cap off on a funnel, until no bubbles)."
   ],
   "check": "Coolant reaches about 88-105 \u00b0C (190-220 \u00b0F) in /live and stays there."
  },
  "coolant-check": {
   "title": "Check coolant level and leaks",
   "diy": 1,
   "minutes": 10,
   "hours": 0.3,
   "parts": [
    {
     "name": "Coolant (correct type)",
     "price": [
      15,
      35
     ]
    }
   ],
   "tools": [
    "flashlight"
   ],
   "steps": [
    "ENGINE COLD. Check the overflow tank level.",
    "Look under the car and around hoses for green, orange or pink drips (sweet smell).",
    "Top up with the correct coolant type, never just tap water long term."
   ],
   "check": "Level stays put after a few drives."
  },
  "battery": {
   "title": "Test and replace the battery",
   "diy": 1,
   "minutes": 20,
   "hours": 0.4,
   "parts": [
    {
     "name": "12 V battery (right group size)",
     "price": [
      100,
      250
     ]
    }
   ],
   "tools": [
    "10 mm wrench",
    "wire brush"
   ],
   "steps": [
    "Engine off overnight: a healthy battery reads about 12.6 V (see /live). Under 12.2 V is weak.",
    "Most parts stores test batteries for free. Do that before buying.",
    "Swap: negative cable off first, positive second. New battery in, positive on first, negative last.",
    "Clean the terminals with a wire brush."
   ],
   "check": "Reads 12.6 V after sitting; starts strong."
  },
  "alternator": {
   "title": "Replace the alternator",
   "diy": 3,
   "minutes": 90,
   "hours": 1.5,
   "used": true,
   "parts": [
    {
     "name": "Alternator (new or reman)",
     "price": [
      120,
      350
     ]
    }
   ],
   "tools": [
    "socket set",
    "serpentine belt tool"
   ],
   "steps": [
    "Check first: engine running should read about 13.5-14.8 V (see /live). Lower = not charging.",
    "Disconnect the battery negative. Release belt tension and take the belt off the alternator.",
    "Unplug, unbolt, swap. Belt back on the same route (photo first!)."
   ],
   "check": "Running voltage 13.5-14.8 V."
  },
  "egr-clean": {
   "title": "Clean the EGR valve and passages",
   "diy": 3,
   "minutes": 90,
   "hours": 1.5,
   "parts": [
    {
     "name": "EGR gasket",
     "price": [
      5,
      20
     ]
    },
    {
     "name": "Carb/throttle cleaner",
     "price": [
      6,
      10
     ]
    }
   ],
   "tools": [
    "socket set",
    "scraper or brush"
   ],
   "steps": [
    "Find the EGR valve (on the intake or exhaust side, with a pipe running to it).",
    "Unbolt it, scrape and spray the carbon out of the valve and the port.",
    "New gasket, bolt back. If the valve is electric and still sticks, replace it."
   ],
   "check": "Code doesn't return."
  },
  "egr-valve": {
   "title": "Replace the EGR valve",
   "diy": 3,
   "minutes": 60,
   "hours": 1.0,
   "used": true,
   "parts": [
    {
     "name": "EGR valve",
     "price": [
      60,
      300
     ]
    }
   ],
   "tools": [
    "socket set"
   ],
   "steps": [
    "Unplug, unbolt, new gasket, new valve, bolt back."
   ],
   "check": "Code doesn't return."
  },
  "throttle-clean": {
   "title": "Clean the throttle body",
   "diy": 1,
   "minutes": 20,
   "hours": 0.4,
   "parts": [
    {
     "name": "Throttle body cleaner",
     "price": [
      6,
      10
     ]
    }
   ],
   "tools": [
    "screwdriver",
    "rag"
   ],
   "steps": [
    "Remove the intake boot from the throttle body.",
    "Spray cleaner on a rag and wipe the black carbon from the bore and plate. Don't force an electronic throttle open by hand with the key on.",
    "Put it back. Some cars need an idle relearn: key on 10 s, start, idle 10 min."
   ],
   "check": "Smooth steady idle."
  },
  "wheel-speed-sensor": {
   "title": "Replace a wheel speed (ABS) sensor",
   "diy": 2,
   "minutes": 45,
   "hours": 0.8,
   "used": true,
   "parts": [
    {
     "name": "ABS wheel speed sensor",
     "price": [
      20,
      80
     ]
    }
   ],
   "tools": [
    "jack + jack stands",
    "socket set"
   ],
   "steps": [
    "Find which wheel from the code. Car on stands, wheel off.",
    "Check the wire first: chewed, rubbed through or unplugged is common.",
    "Unbolt the sensor (one bolt), follow the wire to the plug, swap."
   ],
   "check": "ABS light off after driving above 20 mph."
  },
  "cam-crank-sensor": {
   "title": "Replace the cam or crank position sensor",
   "diy": 2,
   "minutes": 45,
   "hours": 0.8,
   "used": false,
   "parts": [
    {
     "name": "Cam or crank position sensor",
     "price": [
      20,
      90
     ]
    }
   ],
   "tools": [
    "socket set"
   ],
   "steps": [
    "Check the wiring and plug first (oil soaked plugs are common).",
    "Unplug, unbolt (usually one bolt), swap. Use a quality brand; cheap ones fail fast."
   ],
   "check": "Starts easily; code doesn't return."
  },
  "timing-check": {
   "title": "Have the timing chain/belt checked",
   "diy": 5,
   "minutes": 0,
   "hours": 4.0,
   "parts": [
    {
     "name": "Timing chain or belt kit",
     "price": [
      80,
      400
     ]
    }
   ],
   "tools": [],
   "steps": [
    "Check the cheap things first: correct oil level and type, the cam/crank sensors and the VVT solenoid.",
    "If those check out, this is a shop job: a stretched chain or slipped belt can wreck the engine."
   ],
   "check": "Shop confirms cam/crank correlation is in spec."
  },
  "vvt-solenoid": {
   "title": "Check oil, then replace the VVT (variable valve timing) solenoid",
   "diy": 2,
   "minutes": 30,
   "hours": 0.6,
   "parts": [
    {
     "name": "VVT / oil control solenoid",
     "price": [
      30,
      120
     ]
    }
   ],
   "tools": [
    "socket set"
   ],
   "steps": [
    "Check the oil level FIRST. Low or very old oil sets these codes all the time.",
    "Change the oil if it's overdue, clear the code and drive.",
    "If it comes back: unplug and unbolt the solenoid (on the front of the head), check its screen for sludge, replace."
   ],
   "check": "Code doesn't return after an oil change or solenoid swap."
  },
  "oil-change": {
   "title": "Change the oil and filter",
   "diy": 2,
   "minutes": 40,
   "hours": 0.5,
   "parts": [
    {
     "name": "Oil (right grade, see cap or manual)",
     "price": [
      25,
      45
     ]
    },
    {
     "name": "Oil filter",
     "price": [
      6,
      15
     ]
    }
   ],
   "tools": [
    "drain pan",
    "filter wrench",
    "socket for drain plug"
   ],
   "steps": [
    "Warm engine slightly. Drain the oil, replace the drain plug washer.",
    "Swap the filter (oil on the new gasket), refill to the full mark.",
    "Take old oil to a parts store; most recycle it for free."
   ],
   "check": "Dipstick between the marks; no drips."
  },
  "fuel-pump-check": {
   "title": "Check fuel pressure / fuel pump",
   "diy": 4,
   "minutes": 60,
   "hours": 2.0,
   "used": false,
   "parts": [
    {
     "name": "Fuel pump module",
     "price": [
      80,
      350
     ]
    }
   ],
   "tools": [
    "fuel pressure gauge (loaner from parts store)"
   ],
   "steps": [
    "Check the cheap things first: the fuel filter (if your car has one) and the fuel pump fuse/relay.",
    "Borrow a fuel pressure gauge and compare to spec.",
    "Pumps are in the tank: dropping the tank or opening a seat access panel. Fuel = fire risk; work outside, no sparks."
   ],
   "check": "Fuel pressure in spec; no lean codes."
  },
  "injector": {
   "title": "Test or replace a fuel injector",
   "diy": 4,
   "minutes": 90,
   "hours": 1.5,
   "parts": [
    {
     "name": "Fuel injector",
     "price": [
      30,
      120
     ]
    }
   ],
   "tools": [
    "socket set",
    "mechanic's stethoscope or long screwdriver"
   ],
   "steps": [
    "After the coil swap and spark plug check, listen to each injector: it should click steadily.",
    "Swap injectors between cylinders like the coil test, if you can reach them.",
    "Replace the bad one with new O-rings."
   ],
   "check": "Misfire gone."
  },
  "brake-check": {
   "title": "Brake safety check",
   "diy": 3,
   "minutes": 45,
   "hours": 1.0,
   "parts": [
    {
     "name": "Brake pads (axle set)",
     "price": [
      30,
      80
     ]
    },
    {
     "name": "Rotors (pair, if worn)",
     "price": [
      60,
      160
     ]
    }
   ],
   "tools": [
    "jack + jack stands",
    "socket set",
    "C-clamp"
   ],
   "steps": [
    "Check brake fluid level first. Low fluid can mean worn pads or a leak.",
    "Look at pad thickness through the wheel. Under 3 mm = replace.",
    "If you've never done brakes, have someone experienced check your work. Brakes are safety-critical."
   ],
   "check": "Firm pedal, no warning light, no grinding."
  },
  "wiring-check": {
   "title": "Check the wiring and connector",
   "diy": 2,
   "minutes": 20,
   "hours": 0.5,
   "parts": [],
   "tools": [
    "flashlight",
    "electrical contact cleaner"
   ],
   "steps": [
    "Follow the wire from the part named in the code to its plug.",
    "Look for rubbed-through insulation, green corrosion, chewed wires or an unplugged connector.",
    "Clean corroded pins with contact cleaner and plug it back firmly."
   ],
   "check": "Code doesn't return."
  },
  "shop-only": {
   "title": "Take it to a shop you trust",
   "diy": 5,
   "minutes": 0,
   "hours": 1.0,
   "parts": [],
   "tools": [],
   "steps": [
    "This one is not a safe or practical DIY job.",
    "Ask for the diagnosis in writing, with the part and labor hours listed separately. Then check the quote with /quote."
   ],
   "check": "Get a written diagnosis before agreeing to work."
  },
  "capless-filler": {
   "title": "Clean and check the capless fuel filler",
   "diy": 1,
   "minutes": 10,
   "hours": 0.3,
   "parts": [
    {
     "name": "Capless filler funnel/assembly (only if damaged)",
     "price": [
      0,
      90
     ]
    }
   ],
   "tools": [
    "flashlight",
    "the plastic funnel that came with the car (spare tire area)"
   ],
   "steps": [
    "Your car has no gas cap: the filler neck seals itself with a spring flap.",
    "Look inside with a flashlight. Dirt, a stuck flap or a bent seal lets fuel vapor escape.",
    "Push the included funnel in and out a few times to clean and reseat the flap. Don't use a gas station funnel (it can bend it).",
    "Clear the code and drive a few days."
   ],
   "check": "EVAP code doesn't return."
  },
  "lifter-check": {
   "title": "Check for a failed lifter or cam (cylinder deactivation engines)",
   "diy": 5,
   "minutes": 0,
   "hours": 6.0,
   "parts": [
    {
     "name": "Lifters / cam (varies a lot)",
     "price": [
      150,
      900
     ]
    }
   ],
   "tools": [],
   "steps": [
    "Listen at idle: a steady tick or tap from the top of the engine that matches the misfire is the classic sign.",
    "Do the cheap checks first (coil swap test, plugs) so you don't pay for an engine job you don't need.",
    "If the misfire stays on one cylinder with good plug and coil, ask a shop for a compression or valve-lift test on that cylinder.",
    "This repair is an engine teardown: get it in writing and compare 2 quotes (/quote)."
   ],
   "check": "Shop confirms (or rules out) a collapsed lifter or worn cam lobe."
  },
  "air-pump": {
   "title": "Check the secondary air pump and switching valves",
   "diy": 4,
   "minutes": 90,
   "hours": 2.0,
   "parts": [
    {
     "name": "Air injection pump",
     "price": [
      150,
      450
     ]
    },
    {
     "name": "Air switching valve (each)",
     "price": [
      80,
      300
     ]
    }
   ],
   "tools": [
    "socket set",
    "jack + jack stands"
   ],
   "steps": [
    "These systems only run for about a minute on a cold start. Listen for the pump's loud whir right after a cold start.",
    "Water gets into the pump and valves over time; corroded valves are the usual failure.",
    "Check for a warranty extension first (/bulletins): on some trucks the carmaker covered this.",
    "Replace the failed pump or valve(s) the shop identifies."
   ],
   "check": "Code doesn't return after several cold starts."
  },
  "hybrid-battery": {
   "title": "Hybrid battery service (shop only)",
   "diy": 5,
   "minutes": 0,
   "hours": 3.0,
   "parts": [
    {
     "name": "Hybrid battery pack (new, reman or rebuilt)",
     "price": [
      1200,
      4000
     ]
    }
   ],
   "tools": [],
   "steps": [
    "High voltage can kill. Never open the hybrid battery or touch orange cables.",
    "Ask a hybrid shop for a module-by-module battery test first. Sometimes only a few modules are bad.",
    "Compare dealer new vs a reman/rebuilt pack with a warranty. Check /bulletins for warranty coverage (hybrid parts often have longer warranties)."
   ],
   "check": "Written battery test results before you pay for a pack."
  },
  "valve-cover-pcv": {
   "title": "Replace the valve cover with built-in PCV",
   "diy": 3,
   "minutes": 60,
   "hours": 1.0,
   "parts": [
    {
     "name": "Valve cover with PCV (one piece on this engine)",
     "price": [
      60,
      180
     ]
    }
   ],
   "tools": [
    "socket set",
    "torque wrench"
   ],
   "steps": [
    "On this engine the PCV valve is built into the valve cover; a torn diaphragm makes a whistle and a big vacuum leak.",
    "With the engine idling, pull the oil cap: a strong suck or a whistle that changes is the sign.",
    "Remove coils, unbolt the cover, install the new one with its gasket, torque in the pattern on the instructions."
   ],
   "check": "No whistle; idle fuel trims near 0 (see /live)."
  },
  "evap-vent-valve": {
   "title": "Replace the EVAP vent valve (solenoid by the tank)",
   "diy": 2,
   "minutes": 45,
   "hours": 0.8,
   "parts": [
    {
     "name": "EVAP canister vent solenoid",
     "price": [
      25,
      80
     ]
    }
   ],
   "tools": [
    "jack + jack stands",
    "small socket set",
    "flashlight"
   ],
   "steps": [
    "Find the vent valve near the charcoal canister by the fuel tank (rear of the vehicle, underneath).",
    "Mud and rust are the usual killers. Check the plug and wiring first.",
    "Unplug, unclip or unbolt it, swap in the new one, reconnect the hose.",
    "Clear the code and drive a few days."
   ],
   "check": "EVAP code doesn't return."
  },
  "carbon-clean": {
   "title": "Intake valve carbon cleaning (direct-injection engines)",
   "diy": 5,
   "minutes": 0,
   "hours": 3.0,
   "parts": [
    {
     "name": "Intake gaskets + walnut media",
     "price": [
      40,
      120
     ]
    }
   ],
   "tools": [],
   "steps": [
    "Direct-injection engines never wash their intake valves with fuel, so carbon builds up (often by 60,000-100,000 miles).",
    "Signs: rough cold idle and misfires that fade when warm, with good plugs and coils.",
    "A shop removes the intake and blasts the valves clean (walnut blasting). Ask for before/after photos."
   ],
   "check": "Smooth cold idle; misfires gone."
  }
 },
 "rules": {
  "shop": {
   "labor_rate": 130,
   "parts_markup": 1.5,
   "fair_slack": 1.25
  },
  "diy_words": {
   "1": "Anyone can do this",
   "2": "Basic tools",
   "3": "Handy + patience",
   "4": "Experienced DIY",
   "5": "Shop job"
  },
  "drive_words": {
   "ok": "\ud83d\udfe2 Safe to drive. Fix it when you can.",
   "soon": "\ud83d\udfe1 Drive gently and fix it within a few days.",
   "stop": "\ud83d\udd34 Stop driving. Driving more can cause expensive damage."
  },
  "live": {
   "coolant_hot_c": 110,
   "coolant_cold_c": 70,
   "battery_weak_v": 12.2,
   "charging_low_v": 13.4,
   "charging_high_v": 14.9,
   "trim_warn_pct": 10
  },
  "reader": {
   "default": "",
   "baud": 38400,
   "timeout_s": 4
  },
  "data": {
   "bulletins": ""
  },
  "known": {
   "folder": "rules/known"
  }
 },
 "disclaimer": "Garage Wolf is a repair guide, not a guarantee. When it's brakes, steering, airbags or fuel, get a second set of eyes.",
 "known": [
  {
   "makes": [
    "Ford",
    "Lincoln",
    "Mercury"
   ],
   "reviewed": false,
   "entries": [
    {
     "id": "ford-capless-evap",
     "codes": [
      "P0455",
      "P0456",
      "P0457",
      "P0442"
     ],
     "years": [
      2009,
      2022
     ],
     "pattern": "Many Fords have a capless 'Easy Fuel' filler instead of a gas cap. A dirty or stuck filler flap is a very common cause of EVAP leak codes.",
     "check": "No gas cap on your car? Start here. Has a cap? Ignore this one.",
     "job": "capless-filler",
     "confidence": "high"
    },
    {
     "id": "ford-54-3v-plugs",
     "codes": [
      "P0300",
      "P0301",
      "P0302",
      "P0303",
      "P0304",
      "P0305",
      "P0306",
      "P0307",
      "P0308"
     ],
     "models": [
      "F-150",
      "Expedition",
      "Navigator",
      "Mark LT"
     ],
     "years": [
      2004,
      2008
     ],
     "engine": [
      "5.4"
     ],
     "pattern": "The 5.4L 3-valve uses two-piece spark plugs that are famous for breaking off in the head during removal.",
     "check": "Before you pull plugs: use Ford's removal method (crack each plug about 1/8 turn, soak with carbon-dissolving cleaner, wait, then remove slowly) and have a broken-plug extractor ready. If one snaps, stop and get help.",
     "job": "spark-plugs",
     "rank": "note",
     "confidence": "high"
    },
    {
     "id": "ford-54-3v-vct",
     "codes": [
      "P0011",
      "P0012",
      "P0021",
      "P0022"
     ],
     "models": [
      "F-150",
      "Expedition",
      "Navigator",
      "E-150",
      "E-250",
      "E-350"
     ],
     "years": [
      2004,
      2010
     ],
     "engine": [
      "5.4"
     ],
     "pattern": "The 5.4L 3-valve is known for cam phaser and VCT solenoid trouble, usually with a ticking or knocking at idle. Low or old oil makes it much worse.",
     "check": "Check the oil level and change it with the correct grade first. If the code and ticking stay, it's the VCT solenoids, then the cam phasers (shop job).",
     "job": "oil-change",
     "confidence": "high"
    },
    {
     "id": "ford-ecoboost-cac",
     "codes": [
      "P0300",
      "P0301",
      "P0302",
      "P0303",
      "P0304",
      "P0305",
      "P0306"
     ],
     "models": [
      "F-150"
     ],
     "years": [
      2011,
      2016
     ],
     "engine": [
      "3.5"
     ],
     "pattern": "The 3.5L EcoBoost F-150 is known for misfires or stumbling under hard acceleration on humid days: water collects in the intercooler and gets sucked in. EcoBoost plugs also wear out fast.",
     "check": "Check /bulletins: Ford released fixes (revised intercooler parts and software). Plugs on these are often due around 60,000 miles.",
     "job": "spark-plugs",
     "rank": "after-cheap",
     "confidence": "medium"
    },
    {
     "id": "ford-ecoboost-chain",
     "codes": [
      "P0016",
      "P0017",
      "P0018",
      "P0019"
     ],
     "models": [
      "F-150",
      "Expedition",
      "Explorer",
      "Flex",
      "Taurus",
      "Navigator",
      "MKT",
      "MKS"
     ],
     "years": [
      2011,
      2017
     ],
     "engine": [
      "3.5"
     ],
     "pattern": "The first-generation 3.5L EcoBoost is known for timing chain stretch: a rattle for a few seconds on cold starts plus cam/crank correlation codes.",
     "check": "A cold-start rattle plus this code is a strong sign. Don't put it off: a chain that jumps can wreck the engine.",
     "job": "timing-check",
     "confidence": "high"
    },
    {
     "id": "ford-35-water-pump",
     "codes": [
      "P0217",
      "P0118",
      "P0128"
     ],
     "models": [
      "Explorer",
      "Flex",
      "Taurus",
      "Edge",
      "MKX",
      "MKT",
      "MKS",
      "Police Interceptor"
     ],
     "years": [
      2011,
      2019
     ],
     "engine": [
      "3.5",
      "3.7"
     ],
     "pattern": "These V6s have the water pump inside the engine, driven by the timing chain. When it leaks, coolant disappears with no drip, and it can leak into the oil.",
     "check": "Coolant keeps dropping with no puddle? Pull the dipstick and oil cap: milky or tan sludge means coolant in the oil. Stop driving and get it to a shop; this is an engine-out-of-car level job.",
     "job": "coolant-check",
     "confidence": "high"
    }
   ]
  },
  {
   "makes": [
    "Chevrolet",
    "GMC",
    "Cadillac",
    "Buick",
    "Pontiac",
    "Saturn"
   ],
   "reviewed": false,
   "codes": {
    "P0008": {
     "title": "Engine position system problem (usually timing chain stretch)",
     "drive": "soon",
     "causes": [
      {
       "job": "oil-change",
       "why": "Check the oil level NOW. Low oil is the usual reason the chain wore out."
      },
      {
       "job": "timing-check",
       "why": "A stretched timing chain. Don't ignore it."
      }
     ]
    },
    "P0009": {
     "title": "Engine position system problem, bank 2 (usually timing chain stretch)",
     "drive": "soon",
     "causes": [
      {
       "job": "oil-change",
       "why": "Check the oil level NOW. Low oil is the usual reason the chain wore out."
      },
      {
       "job": "timing-check",
       "why": "A stretched timing chain. Don't ignore it."
      }
     ]
    }
   },
   "entries": [
    {
     "id": "gm-afm-lifter",
     "codes": [
      "P0300",
      "P0301",
      "P0302",
      "P0303",
      "P0304",
      "P0305",
      "P0306",
      "P0307",
      "P0308"
     ],
     "models": [
      "Silverado",
      "Sierra",
      "Tahoe",
      "Suburban",
      "Yukon",
      "Escalade",
      "Avalanche",
      "Yukon XL"
     ],
     "years": [
      2007,
      2020
     ],
     "engine": [
      "5.3",
      "6.0",
      "6.2"
     ],
     "pattern": "GM V8s with cylinder deactivation (AFM/DFM) are known for collapsed lifters: a misfire on one cylinder plus a tick from the top of the engine. Many also burn oil and foul plugs.",
     "check": "Do the free coil swap test and look at that cylinder's plug first. A steady tick plus a misfire that stays on the same cylinder points to a lifter (shop job).",
     "job": "lifter-check",
     "rank": "after-cheap",
     "confidence": "high"
    },
    {
     "id": "gm-truck-evap-vent",
     "codes": [
      "P0446",
      "P0449",
      "P0455"
     ],
     "models": [
      "Silverado",
      "Sierra",
      "Tahoe",
      "Suburban",
      "Yukon",
      "Avalanche",
      "Escalade"
     ],
     "years": [
      2007,
      2014
     ],
     "pattern": "These trucks are known for the EVAP vent valve by the fuel tank rusting or sticking.",
     "check": "Check the gas cap first (cheap), then the vent valve under the truck near the tank.",
     "job": "evap-vent-valve",
     "confidence": "high"
    },
    {
     "id": "gm-24-ecotec",
     "codes": [
      "P0008",
      "P0016",
      "P0017"
     ],
     "models": [
      "Equinox",
      "Terrain",
      "LaCrosse",
      "Regal",
      "Malibu",
      "Captiva Sport"
     ],
     "years": [
      2010,
      2013
     ],
     "engine": [
      "2.4"
     ],
     "pattern": "The 2.4L Ecotec of these years is known for burning oil (piston rings). Running low on oil then stretches the timing chain.",
     "check": "Check the dipstick at every fill-up. Ask about /bulletins: GM extended warranty coverage on some of these for oil consumption.",
     "job": "oil-change",
     "confidence": "high"
    },
    {
     "id": "gm-36-chain",
     "codes": [
      "P0008",
      "P0009",
      "P0016",
      "P0017",
      "P0018",
      "P0019"
     ],
     "models": [
      "Traverse",
      "Acadia",
      "Enclave",
      "Equinox",
      "Terrain",
      "Camaro",
      "CTS",
      "SRX",
      "LaCrosse",
      "Malibu",
      "Impala",
      "Colorado",
      "Canyon"
     ],
     "years": [
      2008,
      2017
     ],
     "engine": [
      "3.6"
     ],
     "pattern": "The 3.6L V6 is known for timing chain stretch, especially with long oil-change intervals.",
     "check": "Classic sign: these codes with a rough or slow start. Change the oil on time from here on.",
     "job": "timing-check",
     "confidence": "high"
    },
    {
     "id": "gm-14t-pcv",
     "codes": [
      "P0171",
      "P0106",
      "P0507"
     ],
     "models": [
      "Cruze",
      "Sonic",
      "Trax",
      "Encore"
     ],
     "years": [
      2011,
      2016
     ],
     "engine": [
      "1.4"
     ],
     "pattern": "The 1.4L turbo is known for the PCV valve inside the valve cover tearing: a whistle at idle and a lean code.",
     "check": "Engine idling, pull the oil cap: a strong suck or a whistle that changes is the sign.",
     "job": "valve-cover-pcv",
     "confidence": "high"
    }
   ]
  },
  {
   "makes": [
    "Honda",
    "Acura"
   ],
   "reviewed": false,
   "codes": {
    "P1456": {
     "title": "Fuel vapor (EVAP) leak on the fuel tank side (Honda/Acura code)",
     "drive": "ok",
     "causes": [
      {
       "job": "gas-cap",
       "why": "A worn or loose gas cap is the most common cause on Hondas."
      },
      {
       "job": "evap-vent-valve",
       "why": "The canister vent shut valve by the tank."
      },
      {
       "job": "evap-smoke-test",
       "why": "A cracked EVAP hose or canister."
      }
     ]
    },
    "P1457": {
     "title": "Fuel vapor (EVAP) leak on the canister side (Honda/Acura code)",
     "drive": "ok",
     "causes": [
      {
       "job": "evap-vent-valve",
       "why": "The canister vent shut valve is a known weak spot."
      },
      {
       "job": "evap-smoke-test",
       "why": "A cracked canister or hose."
      },
      {
       "job": "gas-cap",
       "why": "Rule out the gas cap."
      }
     ]
    }
   },
   "entries": [
    {
     "id": "honda-v6-vcm",
     "codes": [
      "P0300",
      "P0301",
      "P0302",
      "P0303",
      "P0304",
      "P0305",
      "P0306"
     ],
     "models": [
      "Accord",
      "Odyssey",
      "Pilot",
      "Ridgeline",
      "Crosstour",
      "MDX",
      "TL",
      "RL",
      "ZDX"
     ],
     "years": [
      2008,
      2017
     ],
     "engine": [
      "3.5",
      "3.7"
     ],
     "pattern": "Honda V6s with cylinder deactivation (VCM) are known for burning oil on the deactivated cylinders, which fouls their spark plugs and causes misfires.",
     "check": "Pull the plug on the misfiring cylinder: oily or caked black means oil fouling. Check /bulletins: Honda extended coverage on some of these for piston rings.",
     "job": "spark-plugs",
     "rank": "after-cheap",
     "confidence": "high"
    }
   ]
  },
  {
   "makes": [
    "Hyundai",
    "Kia"
   ],
   "reviewed": false,
   "codes": {
    "P1326": {
     "title": "Engine knock detected: possible connecting rod bearing wear (Hyundai/Kia knock sensor detection system)",
     "drive": "stop",
     "causes": [
      {
       "job": "shop-only",
       "why": "Take it to a Hyundai/Kia dealer. Many of these engines have a lifetime warranty extension for this exact problem."
      }
     ]
    }
   },
   "entries": [
    {
     "id": "hk-theta2",
     "codes": [
      "P1326",
      "P0325",
      "P0326"
     ],
     "models": [
      "Sonata",
      "Santa Fe",
      "Santa Fe Sport",
      "Tucson",
      "Optima",
      "Sorento",
      "Sportage",
      "Forte",
      "Soul"
     ],
     "years": [
      2011,
      2019
     ],
     "engine": [
      "2.0",
      "2.4"
     ],
     "pattern": "Many Hyundai and Kia 2.0L and 2.4L 'Theta II' engines are known for connecting rod bearing failure: knocking, then possible engine seizure or fire.",
     "check": "Stop driving and call a dealer. Many of these have a LIFETIME engine warranty extension, plus a free knock-sensor software update. Check /recalls and /bulletins with your VIN.",
     "job": "shop-only",
     "confidence": "high"
    }
   ]
  },
  {
   "makes": [
    "Nissan",
    "Infiniti"
   ],
   "reviewed": false,
   "codes": {
    "P17F0": {
     "title": "CVT judder (the automatic transmission shudders) (Nissan code)",
     "drive": "soon",
     "causes": [
      {
       "job": "shop-only",
       "why": "A dealer checks the CVT, updates software or replaces it. Check /bulletins for an extended CVT warranty first."
      }
     ]
    },
    "P17F1": {
     "title": "CVT belt slipping (Nissan code)",
     "drive": "soon",
     "causes": [
      {
       "job": "shop-only",
       "why": "A dealer checks the CVT. Check /bulletins for an extended CVT warranty first."
      }
     ]
    }
   },
   "entries": [
    {
     "id": "nissan-cvt",
     "codes": [
      "P17F0",
      "P17F1",
      "P0744",
      "P0746",
      "P0776",
      "P0841",
      "P0868"
     ],
     "models": [
      "Altima",
      "Rogue",
      "Sentra",
      "Versa",
      "Versa Note",
      "Pathfinder",
      "Murano",
      "Juke",
      "JX35",
      "QX60"
     ],
     "years": [
      2012,
      2019
     ],
     "pattern": "Nissan CVT automatics of these years are known for shuddering, whining and slipping.",
     "check": "Before paying for a transmission, check /bulletins: Nissan extended CVT warranty coverage on many of these, and there are software updates.",
     "job": "shop-only",
     "confidence": "high"
    },
    {
     "id": "nissan-qr25-precat",
     "codes": [
      "P0420"
     ],
     "models": [
      "Altima",
      "Sentra"
     ],
     "years": [
      2002,
      2006
     ],
     "engine": [
      "2.5"
     ],
     "pattern": "The 2.5L of these years is known for its pre-catalytic converter breaking up; pieces can get pulled into the engine and cause oil burning.",
     "check": "A rattle from the exhaust manifold plus oil burning is the sign. Get a shop to look before replacing parts one by one.",
     "job": "catalytic-converter",
     "confidence": "medium"
    },
    {
     "id": "nissan-crank-cam",
     "codes": [
      "P0335",
      "P0340"
     ],
     "models": [
      "Altima",
      "Sentra",
      "Maxima",
      "Quest",
      "Pathfinder",
      "Xterra",
      "Frontier"
     ],
     "years": [
      2002,
      2006
     ],
     "pattern": "These Nissans are known for crank and cam sensor failures that cause stalling. There were recalls.",
     "check": "Check /recalls with your VIN first: if it's an open recall, the fix is free.",
     "job": "cam-crank-sensor",
     "confidence": "high"
    }
   ]
  },
  {
   "makes": [
    "Jeep",
    "Dodge",
    "Ram",
    "Chrysler"
   ],
   "reviewed": false,
   "entries": [
    {
     "id": "fca-pentastar-head",
     "codes": [
      "P0302",
      "P0300",
      "P0304",
      "P0306"
     ],
     "models": [
      "Grand Cherokee",
      "Wrangler",
      "Durango",
      "Journey",
      "Charger",
      "Challenger",
      300,
      "Town & Country",
      "Grand Caravan",
      "Ram 1500",
      "Liberty"
     ],
     "years": [
      2011,
      2013
     ],
     "engine": [
      "3.6"
     ],
     "pattern": "Early 3.6L Pentastar V6s are known for a left cylinder head problem (valve seat), usually showing up as a cylinder 2 misfire with a ticking noise.",
     "check": "Do the coil swap test first. If the misfire stays on cylinder 2 with good plug and coil, ask about /bulletins: there was extended warranty coverage on the left head for many of these.",
     "job": "coil-swap-test",
     "confidence": "medium"
    },
    {
     "id": "fca-hemi-lifter",
     "codes": [
      "P0300",
      "P0301",
      "P0302",
      "P0303",
      "P0304",
      "P0305",
      "P0306",
      "P0307",
      "P0308"
     ],
     "models": [
      "Ram 1500",
      "Ram",
      "Charger",
      "Challenger",
      300,
      "Durango",
      "Grand Cherokee",
      "Magnum"
     ],
     "years": [
      2009,
      2022
     ],
     "engine": [
      "5.7",
      "6.4"
     ],
     "pattern": "Hemi V8s with cylinder deactivation (MDS) are known for lifter roller and cam failure: a tick plus a misfire on one cylinder.",
     "check": "Do the free coil swap test and check that cylinder's plug first. A steady tick plus a misfire that stays put points to the lifter/cam (shop job).",
     "job": "lifter-check",
     "rank": "after-cheap",
     "confidence": "high"
    }
   ]
  },
  {
   "makes": [
    "Subaru"
   ],
   "reviewed": false,
   "entries": [
    {
     "id": "subaru-ej25-headgasket",
     "codes": [
      "P0217",
      "P0118",
      "P0128",
      "P0300",
      "P0301",
      "P0302",
      "P0303",
      "P0304"
     ],
     "models": [
      "Outback",
      "Forester",
      "Impreza",
      "Legacy",
      "Baja"
     ],
     "years": [
      1999,
      2011
     ],
     "engine": [
      "2.5"
     ],
     "pattern": "The non-turbo 2.5L boxer of these years is famous for head gasket leaks: slow coolant or oil seeping, then overheating.",
     "check": "Look for oil or coolant wetness where the cylinder heads meet the block (on the sides, low down). Losing coolant with no drip, or bubbles in the overflow tank, is a warning sign. Don't keep driving it hot.",
     "job": "coolant-check",
     "rank": "after-cheap",
     "confidence": "high"
    }
   ]
  },
  {
   "makes": [
    "Toyota",
    "Lexus",
    "Scion"
   ],
   "reviewed": false,
   "codes": {
    "P2440": {
     "title": "Secondary air system switching valve stuck open (bank 1)",
     "drive": "ok",
     "causes": [
      {
       "job": "air-pump",
       "why": "Corroded air switching valve or pump."
      }
     ]
    },
    "P2441": {
     "title": "Secondary air system switching valve stuck closed (bank 1)",
     "drive": "ok",
     "causes": [
      {
       "job": "air-pump",
       "why": "Corroded air switching valve or pump."
      }
     ]
    },
    "P2442": {
     "title": "Secondary air system switching valve stuck open (bank 2)",
     "drive": "ok",
     "causes": [
      {
       "job": "air-pump",
       "why": "Corroded air switching valve or pump."
      }
     ]
    },
    "P2444": {
     "title": "Secondary air pump stuck on (bank 1)",
     "drive": "ok",
     "causes": [
      {
       "job": "air-pump",
       "why": "The air pump or its relay."
      }
     ]
    },
    "P0A80": {
     "title": "Replace hybrid battery pack (battery weakening)",
     "drive": "soon",
     "causes": [
      {
       "job": "hybrid-battery",
       "why": "One or more battery modules are weak. High voltage: shop only."
      }
     ]
    }
   },
   "entries": [
    {
     "id": "toyota-air-pump",
     "codes": [
      "P2440",
      "P2441",
      "P2442",
      "P2443",
      "P2444",
      "P2445",
      "P0410",
      "P0411",
      "P0418"
     ],
     "models": [
      "Tundra",
      "Sequoia",
      "Land Cruiser",
      "LX 570",
      "GX 470",
      "GX 460"
     ],
     "years": [
      2005,
      2014
     ],
     "pattern": "Toyota and Lexus V8 trucks of these years are known for the secondary air pump and switching valves failing (water and corrosion). The truck may go into limp mode.",
     "check": "Check /bulletins first: Toyota extended warranty coverage on many of these.",
     "job": "air-pump",
     "confidence": "high"
    },
    {
     "id": "toyota-prius-battery",
     "codes": [
      "P0A80",
      "P3000"
     ],
     "models": [
      "Prius",
      "Prius V",
      "Prius C",
      "Camry Hybrid",
      "Highlander Hybrid"
     ],
     "years": [
      2004,
      2017
     ],
     "pattern": "Hybrid batteries on older Toyota hybrids wear out with age and heat. P0A80 is the car asking for a new pack.",
     "check": "Get a module-by-module battery test from a hybrid shop. Never open the pack yourself.",
     "job": "hybrid-battery",
     "confidence": "high"
    },
    {
     "id": "toyota-2az-oil",
     "codes": [
      "P0300",
      "P0301",
      "P0302",
      "P0303",
      "P0304"
     ],
     "models": [
      "Camry",
      "RAV4",
      "Corolla",
      "Matrix",
      "Solara",
      "tC",
      "xB",
      "HS 250h"
     ],
     "years": [
      2006,
      2011
     ],
     "engine": [
      "2.4"
     ],
     "pattern": "The 2.4L 4-cylinder of these years is known for burning oil (piston rings), which fouls plugs and wears out the catalytic converter.",
     "check": "Check the dipstick at every fill-up. Ask about /bulletins: Toyota had a warranty enhancement for oil consumption on many of these.",
     "job": "spark-plugs",
     "rank": "after-cheap",
     "confidence": "high"
    }
   ]
  },
  {
   "makes": [
    "Volkswagen",
    "Audi"
   ],
   "reviewed": false,
   "entries": [
    {
     "id": "vw-20t-pcv",
     "codes": [
      "P0171",
      "P0507",
      "P0106"
     ],
     "models": [
      "Jetta",
      "GTI",
      "Golf",
      "Passat",
      "CC",
      "Tiguan",
      "Beetle",
      "Eos",
      "A3",
      "A4",
      "A5",
      "Q5",
      "TT"
     ],
     "years": [
      2008,
      2016
     ],
     "engine": [
      "2.0"
     ],
     "pattern": "The 2.0T is known for the PCV valve diaphragm tearing: a whistle or squeal at idle and a lean code.",
     "check": "Engine idling, try to pull the oil cap: if it's hard to pull or whistles, the PCV is likely torn.",
     "job": "pcv-valve",
     "note": "On this engine the PCV is a bolt-on unit on the side of the valve cover, about $40-120.",
     "confidence": "high"
    },
    {
     "id": "vw-20t-chain-tensioner",
     "codes": [
      "P0016",
      "P0011",
      "P0341"
     ],
     "models": [
      "Jetta",
      "GTI",
      "Golf",
      "Passat",
      "CC",
      "Tiguan",
      "Beetle",
      "Eos",
      "A3",
      "A4",
      "A5",
      "Q5",
      "TT"
     ],
     "years": [
      2008,
      2013
     ],
     "engine": [
      "2.0"
     ],
     "pattern": "Early 2.0T engines (2008 to about 2012) are known for a timing chain tensioner failure that can destroy the engine with no warning.",
     "check": "Treat this one as urgent: have the tensioner checked or replaced with the updated part before driving much more.",
     "job": "timing-check",
     "confidence": "high"
    },
    {
     "id": "vw-di-carbon",
     "codes": [
      "P0300",
      "P0301",
      "P0302",
      "P0303",
      "P0304"
     ],
     "models": [
      "Jetta",
      "GTI",
      "Golf",
      "Passat",
      "CC",
      "Tiguan",
      "Beetle",
      "Eos",
      "A3",
      "A4",
      "A5",
      "Q5",
      "TT"
     ],
     "years": [
      2008,
      2018
     ],
     "engine": [
      "2.0",
      "1.8"
     ],
     "pattern": "Direct-injection TSI engines are known for carbon buildup on the intake valves: misfires and a rough idle when cold.",
     "check": "Rule out coils and plugs first (VW coils are a common, cheap fix). If misfires stay and fade when warm, it's likely carbon.",
     "job": "ignition-coil",
     "rank": "after-cheap",
     "confidence": "high"
    }
   ]
  }
 ],
 "rig": {
  "spn": {
   "27": {
    "name": "EGR valve position",
    "system": "Engine air (EGR)"
   },
   "51": {
    "name": "Throttle valve position",
    "system": "Engine air"
   },
   "70": {
    "name": "Parking brake switch",
    "system": "Brakes"
   },
   "84": {
    "name": "Road speed signal (from the wheels)",
    "system": "Drivetrain"
   },
   "91": {
    "name": "Accelerator pedal position",
    "system": "Driver controls"
   },
   "94": {
    "name": "Low-side fuel pressure (supply to the high-pressure pump)",
    "system": "Fuel"
   },
   "97": {
    "name": "Water-in-fuel sensor",
    "system": "Fuel"
   },
   "98": {
    "name": "Engine oil level",
    "system": "Engine oil"
   },
   "100": {
    "name": "Engine oil pressure",
    "system": "Engine oil"
   },
   "101": {
    "name": "Crankcase (blow-by) pressure",
    "system": "Engine"
   },
   "102": {
    "name": "Boost pressure in the intake",
    "system": "Turbo / intake"
   },
   "105": {
    "name": "Intake air temperature after the charge cooler",
    "system": "Turbo / intake"
   },
   "108": {
    "name": "Outside air pressure (altitude) sensor",
    "system": "Engine sensors"
   },
   "110": {
    "name": "Engine coolant temperature",
    "system": "Cooling"
   },
   "111": {
    "name": "Coolant level",
    "system": "Cooling"
   },
   "117": {
    "name": "Primary air brake tank pressure",
    "system": "Air brakes"
   },
   "118": {
    "name": "Secondary air brake tank pressure",
    "system": "Air brakes"
   },
   "157": {
    "name": "High-pressure fuel rail pressure",
    "system": "Fuel"
   },
   "158": {
    "name": "Battery voltage seen with the key on",
    "system": "Electrical"
   },
   "168": {
    "name": "Battery / main power voltage at the computer",
    "system": "Electrical"
   },
   "171": {
    "name": "Outside air temperature sensor",
    "system": "Engine sensors"
   },
   "175": {
    "name": "Engine oil temperature",
    "system": "Engine oil"
   },
   "190": {
    "name": "Engine speed (RPM) sensor",
    "system": "Engine sensors"
   },
   "412": {
    "name": "EGR gas temperature",
    "system": "Engine air (EGR)"
   },
   "597": {
    "name": "Brake pedal switch",
    "system": "Driver controls"
   },
   "598": {
    "name": "Clutch pedal switch",
    "system": "Driver controls"
   },
   "629": {
    "name": "The control module itself (internal)",
    "system": "Computers"
   },
   "639": {
    "name": "Truck data network (J1939 wiring between computers)",
    "system": "Computers"
   },
   "641": {
    "name": "Variable-geometry turbo actuator",
    "system": "Turbo / intake"
   },
   "647": {
    "name": "Cooling fan clutch control",
    "system": "Cooling"
   },
   "651": {
    "name": "Fuel injector, cylinder 1",
    "system": "Fuel injectors"
   },
   "652": {
    "name": "Fuel injector, cylinder 2",
    "system": "Fuel injectors"
   },
   "653": {
    "name": "Fuel injector, cylinder 3",
    "system": "Fuel injectors"
   },
   "654": {
    "name": "Fuel injector, cylinder 4",
    "system": "Fuel injectors"
   },
   "655": {
    "name": "Fuel injector, cylinder 5",
    "system": "Fuel injectors"
   },
   "656": {
    "name": "Fuel injector, cylinder 6",
    "system": "Fuel injectors"
   },
   "1569": {
    "name": "Engine power cut (protection derate) is active",
    "system": "Engine protection"
   },
   "1761": {
    "name": "DEF tank level",
    "system": "Aftertreatment (DEF)"
   },
   "2791": {
    "name": "EGR valve control (motor / circuit)",
    "system": "Engine air (EGR)"
   },
   "3031": {
    "name": "DEF tank temperature",
    "system": "Aftertreatment (DEF)"
   },
   "3216": {
    "name": "NOx sensor before the SCR (engine side)",
    "system": "Aftertreatment (NOx)"
   },
   "3226": {
    "name": "NOx sensor after the SCR (tailpipe side)",
    "system": "Aftertreatment (NOx)"
   },
   "3242": {
    "name": "Exhaust temperature going into the DPF",
    "system": "Aftertreatment (DPF)"
   },
   "3246": {
    "name": "Exhaust temperature coming out of the DPF",
    "system": "Aftertreatment (DPF)"
   },
   "3251": {
    "name": "DPF pressure difference (how clogged it looks)",
    "system": "Aftertreatment (DPF)"
   },
   "3361": {
    "name": "DEF doser (injects DEF into the exhaust)",
    "system": "Aftertreatment (DEF)"
   },
   "3364": {
    "name": "DEF quality (is the fluid the right strength?)",
    "system": "Aftertreatment (DEF)"
   },
   "3719": {
    "name": "DPF soot load",
    "system": "Aftertreatment (DPF)"
   },
   "3936": {
    "name": "DPF system overall",
    "system": "Aftertreatment (DPF)"
   },
   "4364": {
    "name": "SCR cleaning efficiency (how well NOx is being removed)",
    "system": "Aftertreatment (SCR)"
   },
   "5246": {
    "name": "Emissions derate countdown (the truck will limit speed/power)",
    "system": "Aftertreatment (SCR)"
   }
  },
  "fmi": {
   "0": {
    "text": "reading is way too HIGH (worst level)",
    "kind": "real"
   },
   "1": {
    "text": "reading is way too LOW (worst level)",
    "kind": "real"
   },
   "2": {
    "text": "signal is jumpy, missing or doesn't make sense",
    "kind": "circuit"
   },
   "3": {
    "text": "voltage too high: wire likely shorted to power or open",
    "kind": "circuit"
   },
   "4": {
    "text": "voltage too low: wire likely shorted to ground",
    "kind": "circuit"
   },
   "5": {
    "text": "current too low: likely a broken wire or unplugged connector",
    "kind": "circuit"
   },
   "6": {
    "text": "current too high: likely a wire rubbing through to ground",
    "kind": "circuit"
   },
   "7": {
    "text": "part isn't responding the way it was told to (mechanical)",
    "kind": "mech"
   },
   "8": {
    "text": "signal frequency or pulse is wrong",
    "kind": "circuit"
   },
   "9": {
    "text": "updates are arriving too slowly or stopped",
    "kind": "network"
   },
   "10": {
    "text": "reading is changing too fast to be real",
    "kind": "circuit"
   },
   "11": {
    "text": "fault found but the exact cause isn't known",
    "kind": "real"
   },
   "12": {
    "text": "the part or module itself looks bad",
    "kind": "mech"
   },
   "13": {
    "text": "out of calibration (needs a setup/relearn)",
    "kind": "mech"
   },
   "14": {
    "text": "special case: check the truck maker's instructions",
    "kind": "real"
   },
   "15": {
    "text": "reading is a little high",
    "kind": "real"
   },
   "16": {
    "text": "reading is high",
    "kind": "real"
   },
   "17": {
    "text": "reading is a little low",
    "kind": "real"
   },
   "18": {
    "text": "reading is low",
    "kind": "real"
   },
   "19": {
    "text": "data received over the network is bad",
    "kind": "network"
   },
   "20": {
    "text": "reading has slowly drifted high",
    "kind": "circuit"
   },
   "21": {
    "text": "reading has slowly drifted low",
    "kind": "circuit"
   },
   "31": {
    "text": "the condition is present",
    "kind": "real"
   }
  },
  "modules": {
   "0": "Engine",
   "1": "Engine (2nd)",
   "3": "Transmission",
   "11": "ABS brakes",
   "15": "Engine brake / retarder",
   "23": "Dash / instrument cluster",
   "33": "Body controller",
   "49": "Cab controller",
   "61": "Aftertreatment (emissions)"
  },
  "rules": [
   {
    "spn": [
     1761
    ],
    "fmi": [
     1,
     17,
     18
    ],
    "title": "DEF tank is low",
    "drive": "soon",
    "note": "Run it out and most trucks will limit speed until it's refilled.",
    "causes": [
     {
      "job": "def-fill",
      "why": "Simply low. Top it off with fresh DEF."
     },
     {
      "job": "def-level-sender",
      "why": "Tank is full but it still says low? The level sender in the tank."
     }
    ]
   },
   {
    "spn": [
     3364
    ],
    "title": "DEF fluid isn't the right strength",
    "drive": "soon",
    "note": "Bad DEF (watered down, old, wrong fluid) is the #1 cause of emissions derates.",
    "causes": [
     {
      "job": "def-test",
      "why": "A $15-20 refractometer tells you in a minute if the DEF is bad."
     },
     {
      "job": "def-drain-refill",
      "why": "If it tests bad: drain the tank and refill with fresh, sealed DEF."
     },
     {
      "job": "def-quality-sensor",
      "why": "DEF tests good but the fault stays? The quality sensor in the tank sender."
     }
    ]
   },
   {
    "spn": [
     4364
    ],
    "title": "Emissions system isn't cleaning NOx well enough",
    "drive": "soon",
    "note": "Left alone this usually leads to a derate. Work the list in order: the cheap causes are common.",
    "causes": [
     {
      "job": "def-test",
      "why": "Weak DEF is the most common cause and the cheapest to check."
     },
     {
      "job": "def-doser-check",
      "why": "A crusty or clogged doser can't spray enough DEF."
     },
     {
      "job": "exhaust-leak-check",
      "why": "Exhaust leaks before the sensors throw the readings off."
     },
     {
      "job": "nox-sensor",
      "why": "A lazy NOx sensor makes good efficiency look bad."
     },
     {
      "job": "scr-catalyst",
      "why": "Last, and rarely: a contaminated or failed SCR catalyst."
     }
    ]
   },
   {
    "spn": [
     3216,
     3226
    ],
    "fmi": [
     2,
     3,
     4,
     5,
     6,
     8,
     9,
     10,
     12,
     19,
     20,
     21
    ],
    "title": "NOx sensor signal problem",
    "drive": "soon",
    "causes": [
     {
      "job": "wiring-check",
      "why": "Check the sensor's plug and the little control box on its wire for corrosion and damage."
     },
     {
      "job": "exhaust-leak-check",
      "why": "A leak near the sensor gives it bad readings."
     },
     {
      "job": "nox-sensor",
      "why": "NOx sensors are a common wear item on modern trucks."
     }
    ]
   },
   {
    "spn": [
     3216,
     3226
    ],
    "title": "NOx reading out of range",
    "drive": "soon",
    "causes": [
     {
      "job": "def-test",
      "why": "Bad DEF makes the after-SCR NOx reading too high."
     },
     {
      "job": "exhaust-leak-check",
      "why": "Leaks before the sensor skew it."
     },
     {
      "job": "nox-sensor",
      "why": "The sensor itself drifting."
     }
    ]
   },
   {
    "spn": [
     3719,
     3936
    ],
    "fmi": [
     0,
     15,
     16,
     31
    ],
    "title": "DPF is loaded up with soot",
    "drive": "soon",
    "note": "If it gets too full the truck will derate and may need a shop cleaning.",
    "causes": [
     {
      "job": "dpf-regen",
      "why": "A parked (stationary) regen burns the soot off. Often fixes it outright."
     },
     {
      "job": "dpf-hoses",
      "why": "Cracked or plugged sensor hoses make the DPF look fuller than it is."
     },
     {
      "job": "soot-source",
      "why": "If it keeps loading fast, something upstream makes extra soot: injector, EGR or turbo."
     },
     {
      "job": "dpf-clean",
      "why": "Ash builds up over time: the DPF gets pulled and cleaned at a shop."
     }
    ]
   },
   {
    "spn": [
     3251
    ],
    "title": "DPF pressure reading problem",
    "drive": "soon",
    "causes": [
     {
      "job": "dpf-hoses",
      "why": "The two small hoses to this sensor crack, melt or fill with soot. Cheap fix."
     },
     {
      "job": "wiring-check",
      "why": "Check the sensor plug and wiring."
     },
     {
      "job": "dpf-pressure-sensor",
      "why": "Replace the pressure sensor."
     }
    ]
   },
   {
    "spn": [
     3361
    ],
    "title": "DEF doser problem",
    "drive": "soon",
    "causes": [
     {
      "job": "def-doser-check",
      "why": "White crystals and clogs at the doser are very common."
     },
     {
      "job": "wiring-check",
      "why": "Check the doser's plug and wiring."
     },
     {
      "job": "def-doser-replace",
      "why": "Replace the doser if cleaning doesn't fix it."
     }
    ]
   },
   {
    "spn": [
     5246
    ],
    "title": "Emissions derate is coming",
    "drive": "soon",
    "note": "This is the warning before (or during) a speed/power limit. Fix the DEF/SCR fault that caused it.",
    "causes": [
     {
      "job": "def-test",
      "why": "Most derate countdowns start with low or bad DEF."
     },
     {
      "job": "def-doser-check",
      "why": "Next most common: the doser."
     },
     {
      "job": "nox-sensor",
      "why": "Then the NOx sensors."
     }
    ]
   },
   {
    "spn": [
     110
    ],
    "fmi": [
     0,
     15,
     16
    ],
    "title": "Engine is running hot",
    "drive": "stop",
    "note": "If the gauge is in the red, pull over and shut it down. Never open a hot radiator cap.",
    "causes": [
     {
      "job": "coolant-level",
      "why": "Low coolant is the most common cause."
     },
     {
      "job": "fan-clutch",
      "why": "A fan that doesn't kick on lets it overheat at low speed."
     },
     {
      "job": "radiator-airflow",
      "why": "Bugs, dirt or a bent grille blocking the radiator."
     },
     {
      "job": "thermostat",
      "why": "A stuck thermostat."
     },
     {
      "job": "water-pump",
      "why": "A failing water pump (look for leaks at the weep hole)."
     }
    ]
   },
   {
    "spn": [
     111
    ],
    "title": "Coolant is low",
    "drive": "soon",
    "causes": [
     {
      "job": "coolant-level",
      "why": "Top it off when cool, then find where it's going."
     },
     {
      "job": "coolant-leak",
      "why": "Hoses, clamps, radiator and water pump are the usual leaks."
     }
    ]
   },
   {
    "spn": [
     100
    ],
    "fmi": [
     1,
     17,
     18
    ],
    "title": "Low engine oil pressure",
    "drive": "stop",
    "note": "Real low oil pressure destroys an engine in minutes. Stop and shut it down.",
    "causes": [
     {
      "job": "oil-level",
      "why": "Check the oil level first."
     },
     {
      "job": "wiring-check",
      "why": "If the level is fine, a bad sender or wire is common. Have it confirmed with a gauge before driving."
     }
    ]
   },
   {
    "spn": [
     157
    ],
    "title": "Fuel rail pressure problem",
    "drive": "soon",
    "causes": [
     {
      "job": "fuel-filters",
      "why": "Clogged fuel filters are the cheapest and most common cause."
     },
     {
      "job": "fuel-supply",
      "why": "Air in the fuel, a weak lift pump or a pinched line."
     },
     {
      "job": "wiring-check",
      "why": "The rail pressure sensor and its wiring."
     },
     {
      "job": "injector-leak-test",
      "why": "Leaking injectors bleed pressure off (shop test)."
     }
    ]
   },
   {
    "spn": [
     94
    ],
    "title": "Low-side fuel pressure problem",
    "drive": "soon",
    "causes": [
     {
      "job": "fuel-filters",
      "why": "Start with the filters."
     },
     {
      "job": "fuel-supply",
      "why": "Then air leaks, lines and the lift pump."
     }
    ]
   },
   {
    "spn": [
     97
    ],
    "title": "Water in the fuel",
    "drive": "soon",
    "causes": [
     {
      "job": "drain-water",
      "why": "Drain the water separator."
     },
     {
      "job": "fuel-filters",
      "why": "Replace the fuel filter if it comes back."
     }
    ]
   },
   {
    "spn": [
     102
    ],
    "fmi": [
     1,
     17,
     18
    ],
    "title": "Low boost (turbo isn't building enough pressure)",
    "drive": "soon",
    "causes": [
     {
      "job": "boost-leak",
      "why": "A split charge-air hose or loose clamp is the most common cause."
     },
     {
      "job": "air-filter",
      "why": "A plugged air filter starves the turbo."
     },
     {
      "job": "turbo-actuator",
      "why": "The variable-geometry turbo actuator sticking."
     },
     {
      "job": "turbo",
      "why": "Last: the turbo itself."
     }
    ]
   },
   {
    "spn": [
     27,
     2791,
     412
    ],
    "title": "EGR system problem",
    "drive": "soon",
    "causes": [
     {
      "job": "wiring-check",
      "why": "Check the EGR valve plug and wiring."
     },
     {
      "job": "egr-clean",
      "why": "Soot buildup makes the valve stick."
     },
     {
      "job": "egr-cooler",
      "why": "A leaking or plugged EGR cooler (shop job)."
     }
    ]
   },
   {
    "spn": [
     641
    ],
    "title": "Turbo actuator problem",
    "drive": "soon",
    "causes": [
     {
      "job": "wiring-check",
      "why": "Check the actuator plug and wiring."
     },
     {
      "job": "turbo-actuator",
      "why": "Actuators often need a recalibration or replacement."
     }
    ]
   },
   {
    "spn": [
     651,
     652,
     653,
     654,
     655,
     656
    ],
    "title": "Fuel injector problem on one cylinder",
    "drive": "soon",
    "causes": [
     {
      "job": "wiring-check",
      "why": "Injector harness and connectors under the valve cover chafe and fail."
     },
     {
      "job": "injector-cutout",
      "why": "A shop cylinder cutout test confirms which injector is weak."
     },
     {
      "job": "injector-replace",
      "why": "Replace the injector."
     }
    ]
   },
   {
    "spn": [
     117,
     118
    ],
    "fmi": [
     1,
     17,
     18
    ],
    "title": "Low air brake pressure",
    "drive": "stop",
    "note": "Do not drive with low air pressure. Brakes may not work right and spring brakes can apply.",
    "causes": [
     {
      "job": "air-leak-check",
      "why": "Listen for leaks: lines, gladhands, valves and tanks."
     },
     {
      "job": "air-dryer",
      "why": "A plugged air dryer cartridge or a stuck purge valve."
     },
     {
      "job": "compressor-governor",
      "why": "Governor setting or a weak compressor."
     }
    ]
   },
   {
    "spn": [
     158,
     168
    ],
    "fmi": [
     1,
     4,
     17,
     18
    ],
    "title": "Low battery voltage",
    "drive": "soon",
    "causes": [
     {
      "job": "battery-terminals",
      "why": "Loose or corroded battery terminals and grounds."
     },
     {
      "job": "battery-test",
      "why": "Test each battery; one weak battery drags the rest down."
     },
     {
      "job": "alternator-test",
      "why": "Check the alternator output."
     }
    ]
   },
   {
    "spn": [
     639
    ],
    "title": "Truck data network problem",
    "drive": "soon",
    "causes": [
     {
      "job": "network-check",
      "why": "Water or corrosion in connectors, or a missing end resistor on the network."
     },
     {
      "job": "battery-terminals",
      "why": "Low voltage and bad grounds cause network errors too."
     }
    ]
   },
   {
    "spn": [
     629
    ],
    "title": "A control module reports an internal problem",
    "drive": "soon",
    "causes": [
     {
      "job": "battery-terminals",
      "why": "Check power and grounds to the module first."
     },
     {
      "job": "module-reflash",
      "why": "A dealer software update often fixes internal faults."
     }
    ]
   }
  ],
  "jobs": {
   "def-fill": {
    "title": "Fill the DEF tank",
    "diy": 1,
    "steps": [
     "Use fresh, sealed DEF (check the date on the jug).",
     "Fill the blue-cap tank only. Never put DEF in the fuel tank."
    ]
   },
   "def-level-sender": {
    "title": "Check the DEF level sender",
    "diy": 4,
    "steps": [
     "Compare the gauge with the real level.",
     "Check the sender's plug; the sender is part of the in-tank unit."
    ]
   },
   "def-test": {
    "title": "Test DEF with a refractometer",
    "diy": 1,
    "steps": [
     "Take a sample from the DEF tank.",
     "Good DEF reads about 32.5% urea (around 31.8-33.2%).",
     "Low reading = watered down or old: drain and refill."
    ]
   },
   "def-drain-refill": {
    "title": "Drain and refill the DEF tank",
    "diy": 2,
    "steps": [
     "Drain the tank into a clean container (DEF is mildly corrosive; wipe spills).",
     "Refill with fresh sealed DEF, then clear faults and drive to let the system re-check."
    ]
   },
   "def-quality-sensor": {
    "title": "Replace the DEF quality sensor (in the tank unit)",
    "diy": 4,
    "steps": [
     "Usually part of the tank's sender/heater unit.",
     "Shop or experienced DIY."
    ]
   },
   "def-doser-check": {
    "title": "Inspect and clean the DEF doser",
    "diy": 3,
    "steps": [
     "Let the exhaust cool.",
     "Remove the doser and look for white crystals at the tip and lines.",
     "Clean with warm water (not tools that scratch), reinstall with a new gasket."
    ]
   },
   "def-doser-replace": {
    "title": "Replace the DEF doser",
    "diy": 4,
    "steps": [
     "Replace with the correct part number for the engine.",
     "Some engines need a doser test or priming after replacement."
    ]
   },
   "exhaust-leak-check": {
    "title": "Check for exhaust leaks before the sensors",
    "diy": 2,
    "steps": [
     "Look for black soot trails at clamps, flex pipes and joints.",
     "Fix leaks before replacing any sensors."
    ]
   },
   "nox-sensor": {
    "title": "Replace a NOx sensor",
    "diy": 3,
    "steps": [
     "Find which one: before the SCR (engine side) or after (tailpipe side).",
     "Use the right part for the engine; the sensor and its control box come as one unit.",
     "Use anti-seize on the threads, clear faults and drive."
    ]
   },
   "scr-catalyst": {
    "title": "SCR catalyst (shop)",
    "diy": 5,
    "steps": [
     "Only after DEF, doser, leaks and sensors are ruled out.",
     "A shop confirms with a performance test."
    ]
   },
   "dpf-regen": {
    "title": "Run a parked (stationary) regen",
    "diy": 1,
    "steps": [
     "Park safely away from anything that can burn; exhaust gets very hot.",
     "Start the regen from the dash switch or menu and stay with the truck.",
     "Takes about 20-60 minutes depending on the truck."
    ]
   },
   "dpf-hoses": {
    "title": "Check the DPF pressure sensor hoses",
    "diy": 2,
    "steps": [
     "Find the two small hoses running from the DPF to the pressure sensor.",
     "Look for cracks, melted spots or soot plugs; replace the hoses if in doubt."
    ]
   },
   "dpf-pressure-sensor": {
    "title": "Replace the DPF pressure sensor",
    "diy": 3,
    "steps": [
     "Replace the sensor, then clear faults and let it re-check."
    ]
   },
   "soot-source": {
    "title": "Find what's making extra soot",
    "diy": 5,
    "steps": [
     "Common causes: leaking injectors, a sticking EGR valve, boost leaks or a worn turbo.",
     "Fix the cause, or the DPF will keep loading up."
    ]
   },
   "dpf-clean": {
    "title": "DPF cleaning (shop)",
    "diy": 5,
    "steps": [
     "Ash doesn't burn off in a regen.",
     "A shop removes the DPF and cleans it (often a few hundred thousand miles between cleanings)."
    ]
   },
   "coolant-level": {
    "title": "Check and top off coolant",
    "diy": 1,
    "steps": [
     "Only when the engine is cool. Never open a hot cap.",
     "Use the coolant type your engine calls for (check the label on the tank)."
    ]
   },
   "coolant-leak": {
    "title": "Find the coolant leak",
    "diy": 2,
    "steps": [
     "Look for drips, crusty residue and wet spots at hoses, clamps, the radiator and water pump."
    ]
   },
   "fan-clutch": {
    "title": "Check the cooling fan clutch",
    "diy": 3,
    "steps": [
     "Fan should lock up (roar) when the engine gets hot or the A/C is on high.",
     "Check air lines/solenoid on air-engaged fan clutches."
    ]
   },
   "radiator-airflow": {
    "title": "Clean the radiator and charge cooler",
    "diy": 2,
    "steps": [
     "Blow out bugs and dirt from the engine side out.",
     "Straighten bent fins and check the shutters (if fitted) open."
    ]
   },
   "thermostat": {
    "title": "Replace the thermostat(s)",
    "diy": 3,
    "steps": [
     "Many heavy-duty engines use more than one thermostat; replace as a set."
    ]
   },
   "water-pump": {
    "title": "Replace the water pump",
    "diy": 4,
    "steps": [
     "Look for coolant at the weep hole or a wobbly pulley first."
    ]
   },
   "oil-level": {
    "title": "Check the oil level",
    "diy": 1,
    "steps": [
     "Park level, wait a few minutes after shutdown, check the dipstick."
    ]
   },
   "wiring-check": {
    "title": "Check the wiring and connector",
    "diy": 2,
    "steps": [
     "Find the part named in the fault.",
     "Unplug it: look for green corrosion, bent pins or water.",
     "Follow the wire: rubbed-through spots near brackets and exhaust are common.",
     "Plug back in firmly, clear the fault and see if it returns."
    ]
   },
   "fuel-filters": {
    "title": "Replace the fuel filters",
    "diy": 2,
    "steps": [
     "Replace primary and secondary filters as a set.",
     "Prime the fuel system after (hand primer or electric primer, depending on the engine)."
    ]
   },
   "fuel-supply": {
    "title": "Check the fuel supply side",
    "diy": 3,
    "steps": [
     "Look for air in the fuel (bubbles in a clear line), loose fittings and pinched lines.",
     "Check the lift/transfer pump."
    ]
   },
   "drain-water": {
    "title": "Drain the water separator",
    "diy": 1,
    "steps": [
     "Open the drain on the fuel/water separator until clean fuel comes out."
    ]
   },
   "injector-leak-test": {
    "title": "Injector leak-off test (shop)",
    "diy": 5,
    "steps": [
     "A shop measures how much fuel each injector returns."
    ]
   },
   "boost-leak": {
    "title": "Find a boost (charge air) leak",
    "diy": 2,
    "steps": [
     "Check every charge-air hose and clamp between the turbo, charge cooler and intake.",
     "Oily residue or a hissing sound under load points to the leak."
    ]
   },
   "air-filter": {
    "title": "Check the air filter",
    "diy": 1,
    "steps": [
     "Check the restriction indicator; replace the filter if it's in the red."
    ]
   },
   "turbo-actuator": {
    "title": "Turbo actuator: relearn or replace",
    "diy": 4,
    "steps": [
     "Many actuators need a calibration with a shop tool after replacement."
    ]
   },
   "turbo": {
    "title": "Turbo (shop)",
    "diy": 5,
    "steps": [
     "Check for shaft play and oil leaks; replace if worn."
    ]
   },
   "egr-clean": {
    "title": "Clean the EGR valve",
    "diy": 4,
    "steps": [
     "Remove and clean soot buildup; replace gaskets."
    ]
   },
   "egr-cooler": {
    "title": "EGR cooler (shop)",
    "diy": 5,
    "steps": [
     "Shop pressure test for leaks or blockage."
    ]
   },
   "injector-cutout": {
    "title": "Cylinder cutout test (shop)",
    "diy": 5,
    "steps": [
     "A shop tool turns off one injector at a time to find the weak one."
    ]
   },
   "injector-replace": {
    "title": "Replace the injector",
    "diy": 4,
    "steps": [
     "Use the right part and code the new injector to the engine if required."
    ]
   },
   "air-leak-check": {
    "title": "Find the air leak",
    "diy": 2,
    "steps": [
     "Build full pressure, shut off, and listen. Spray soapy water on fittings to see bubbles.",
     "Check gladhand seals, lines, valves and tank drains."
    ]
   },
   "air-dryer": {
    "title": "Air dryer service",
    "diy": 3,
    "steps": [
     "Replace the desiccant cartridge; check the purge valve isn't stuck open."
    ]
   },
   "compressor-governor": {
    "title": "Check the governor and compressor",
    "diy": 4,
    "steps": [
     "Check cut-in and cut-out pressures against your truck's spec.",
     "A slow build-up time points to a weak compressor."
    ]
   },
   "battery-terminals": {
    "title": "Clean battery terminals and grounds",
    "diy": 1,
    "steps": [
     "Clean and tighten every battery cable and the main grounds (frame and engine)."
    ]
   },
   "battery-test": {
    "title": "Test the batteries",
    "diy": 2,
    "steps": [
     "Test each battery separately; replace weak ones (ideally as a set)."
    ]
   },
   "alternator-test": {
    "title": "Check the alternator",
    "diy": 2,
    "steps": [
     "Engine running: the system should read about 13.8-14.4 V."
    ]
   },
   "network-check": {
    "title": "Check the data network wiring",
    "diy": 3,
    "steps": [
     "Look for water and corrosion in connectors on the network wires.",
     "With power off, the network should read about 60 ohms between the two data pins at the 9-pin plug."
    ]
   },
   "module-reflash": {
    "title": "Module software update (dealer)",
    "diy": 5,
    "steps": [
     "A dealer checks for and installs updates for that module."
    ]
   },
   "generic-circuit": {
    "title": "Check the wiring, connector and sensor",
    "diy": 2,
    "steps": [
     "This kind of fault is usually wiring: check the plug and wires to the part named first.",
     "Then the sensor or part itself."
    ]
   },
   "generic-real": {
    "title": "Check the real system",
    "diy": 2,
    "steps": [
     "This kind of fault usually means the thing being measured really is off (level, pressure, temperature).",
     "Check that system directly before replacing sensors."
    ]
   },
   "generic-network": {
    "title": "Check network wiring and power",
    "diy": 3,
    "steps": [
     "Check battery voltage, grounds and data connectors first."
    ]
   },
   "generic-mech": {
    "title": "Check that the part moves and works",
    "diy": 3,
    "steps": [
     "The computer commanded the part but it didn't respond: check for sticking, binding or a failed actuator."
    ]
   }
  }
 },
 "vpic": "https://vpic.nhtsa.dot.gov/api/vehicles",
 "api": "https://api.nhtsa.gov",
 "noBluetooth": "This browser can't use Bluetooth. On Android use Chrome. On iPhone, get Garage Wolf from the App Store.",
 "noBluetoothShort": "Android: works right in Chrome. iPhone: use the App Store version (iPhone browsers don't allow Bluetooth)."
};
