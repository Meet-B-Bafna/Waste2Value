import mongoose from "mongoose";
import { connect } from "../src/database/db";
import Municipality from "../src/models/municipality.model";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function main() {
  try {
    await connect();

    const latitude = 18.745294493185465;
    const longitude = 73.41349853746718;

    // Temporary test boundary: approximately 6 km radius.
    const radiusInMeters = 6000;

    const latitudeOffset = radiusInMeters / 111320;
    const longitudeOffset =
      radiusInMeters /
      (111320 * Math.cos((latitude * Math.PI) / 180));

    const ring: number[][] = [];

    for (let i = 0; i <= 64; i++) {
      const angle = (i / 64) * 2 * Math.PI;

      const pointLongitude =
        longitude + longitudeOffset * Math.cos(angle);

      const pointLatitude =
        latitude + latitudeOffset * Math.sin(angle);

      ring.push([pointLongitude, pointLatitude]);
    }

    await Municipality.findOneAndUpdate(
      { name: "waste2value-test" },
      {
        name: "waste2value-test",
        officeName: "Waste2Value Test Office",
        email: process.env.TEST_MUNICIPALITY_EMAIL,
        boundary: {
          type: "Polygon",
          coordinates: [ring],
        },
        isActive: true,
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
      }
    );

    console.log(
      "Temporary test municipality with an approximately 6 km radius created successfully."
    );
  } catch (error) {
    console.error("Error:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

main();