import { LuaFactory } from "wasmoon";
import { HARD_TIMEOUT_MS } from "../constants/constants";
import type { RuntimeOptions } from "../types/types";
import { MixiLuaEngine } from "./engine";

export class MixiLuaFactory {
  private readonly factory: LuaFactory;

  constructor(wasmUri?: string) {
    this.factory = new LuaFactory(wasmUri);
  }

  async createEngine(options?: Partial<RuntimeOptions>): Promise<MixiLuaEngine> {
    const lua = await this.factory.createEngine({
      openStandardLibs: false,
      traceAllocations: true,
      injectObjects: false,
      enableProxy: false,
      functionTimeout: options?.limits?.hardTimeoutMs ?? HARD_TIMEOUT_MS,
    });
    return new MixiLuaEngine(lua, options);
  }
}
