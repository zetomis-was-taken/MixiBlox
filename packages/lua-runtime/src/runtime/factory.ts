import { LuaFactory } from "wasmoon";
import type { RuntimeOptions } from "../types/types.js";
import { MixiLuaEngine } from "./engine.js";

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
    });
    try {
      return new MixiLuaEngine(lua, options);
    } catch (err) {
      lua.global.close();
      throw err;
    }
  }
}
