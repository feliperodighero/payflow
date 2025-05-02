import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database.module";
import { SeedService } from "./seed.service";

@Module({
    imports: [DatabaseModule],
    providers: [],
    exports: [SeedService]
})
export class SeedModule { }
