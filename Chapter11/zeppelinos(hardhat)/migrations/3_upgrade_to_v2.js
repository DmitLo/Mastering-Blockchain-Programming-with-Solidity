//const { upgradeProxy } = require('@openzeppelin/truffle-upgrades');
import { upgradeProxy } from '@openzeppelin/truffle-upgrades';

const StableToken = artifacts.require('StableToken');
const StableTokenV2 = artifacts.require('StableTokenV2');

module.exports = async function (deployer) {
    const existing = await StableToken.deployed();
    await upgradeProxy(existing.address, StableTokenV2, { deployer });
    console.log('Contract upgraded');
};
