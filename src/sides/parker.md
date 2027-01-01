---
title: Parker
description: A DIY garage parking sensor built around an infrared time-of-flight sensor. The light goes from green to yellow to red to tell you when to stop.
date: "2026-12-31"
layout: layouts/side_detail.njk
tags: sideproject
permalink: /sides/parker/
coverImage: 2026/12/parker-garage.jpg
coverPosition: 49% 43%
coverZoom: 1.5
status: In development
githubUrl: https://github.com/jplummer/parker
ogImage: /assets/images/og/v2/sides-parker.png
---
![A translucent teal case, about the size of a pack of gum, stuck upright to a black steel shelf. It has a small sensor window near the top, a white button near the bottom, and a USB cable plugged into its lower end.](/assets/images/2026/12/parker-garage.jpg)
*Parker in the garage, held on by its magnets.*

An infrared Time-of-Flight sensor, an indicator light, and a button tell you when your car is in the right spot in the garage. No more tennis ball on a string.

It'll probably become a printable kit on [MakerWorld](https://makerworld.com/), and it's markedly simpler than the [ISS pointer bot](/sides/pointer-ar/) idea.

## How it works

Park the car exactly where you want it, then hold the button until the light blinks. Green blinks mean Parker saved the distance. Red blinks mean it didn't, so try again.

After that, green means Parker sees you, yellow means you're getting close, and steady red means stop. Blinking red means you've gone too far. Once you're parked, the light goes out.

My first version used green for "parked correctly." The second person I described it to objected on the spot: red means stop, and stop is what you want to do when you're in the right place.

## The case

![A couple small circuit boards taped to the garage shelving.](/assets/images/2026/08/parker-prototype.jpg)
*Before the case: a couple boards taped to the garage shelving. It worked!*

Parker now has a 3D-printed case, about 60 × 22 × 10 mm, that snaps together around the two boards. It hangs on two screws or sticks to steel with magnets sealed inside the back. The LED shines through a single layer of plastic, so the front looks unbroken when the light is off.

![Five 3D-printed parts in a row on a desk mat: a flat purple plate with ribs to hold the boards, then four pale case fronts, each with a sensor window near the top and a button near the bottom. The first front has a ledge over its window, and the last is the narrowest.](/assets/images/2026/12/parker-case-iterations.jpg)
*From the first backing plate to a snap-together case, oldest on the left.*

It took nine small iterations. Snap hooks printed upright broke after one use, so the parts that flex now lie flat in the print. One button cap held the button down all the time, because the switch on the board stands taller than it does in the manufacturer's model.

## Logging and power cuts

I took a new version out to the garage, plugged it in, and got a short green blink every few seconds and no response to the button. The end of the program had been erased, probably because I'd cut the power while Parker was writing to its log. Now it holds log entries in memory and saves them once things go quiet, and the updater stops Parker before I unplug it.

## Status

Parker works in my garage, with my car. I've put a second one together, and it still needs its software.

See [garage-parking-indicator-design.md](https://github.com/jplummer/parker/blob/main/garage-parking-indicator-design.md) for the full design doc: state machine, distance parameters, power strategy trade-offs, and a running bring-up/troubleshooting log. That explains how and why this thing works the way it does.

## What's on the wall – hardware phase 1

* [Adafruit QT Py S3](https://learn.adafruit.com/adafruit-qt-py-esp32-s3/overview), 2MB PSRAM, STEMMA QT (product 5700)
* [Adafruit VL53L1X](https://learn.adafruit.com/adafruit-vl53l1x/overview) Time of Flight sensor, STEMMA QT breakout (product 3967)
* STEMMA QT / Qwiic cable
* USB-C cable
* 3D-printed case in three parts: front, back, and button cap
* Two screws, or two magnets for a steel shelf

Everything in phase 1 runs off what's already on the dev board and can be assembled without soldering. That's ideal for a project like this that I hope others will be able to source and assemble easily.

## What's next

* Finish the second Parker, then fix what's confusing in the [parts list](https://github.com/jplummer/parker/blob/main/hardware/BOM.md) and [case instructions](https://github.com/jplummer/parker/blob/main/hardware/enclosure/README.md)
* See the car from farther away, so green comes on sooner
* Try a row of LEDs that converge as the car gets closer
* Work out whether it can run on a battery
* Publish it, probably on MakerWorld

## License

Licensed under [PolyForm Noncommercial 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0/).

<h2 id="privacy-and-terms">Privacy and terms</h2>

Parker doesn't have an app. It's a garage sensor with its own onboard software, updated over USB. It isn't planned to send telemetry, though a future version might send anonymous usage counts if that turns out to be useful for reliability. It doesn't run ads, sell data, or share data with third parties, and it isn't directed at children or intended for anyone under 13.

This is a personal project, offered as-is, without warranty of any kind, and with no guarantee of error-free or continuous operation. I maintain it when I have time to, and may update or discontinue it at any time, though I'll try to give notice. Source is on [GitHub](https://github.com/jplummer/parker) under the PolyForm Noncommercial License 1.0.0 – see the repository for current terms.
